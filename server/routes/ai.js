import express from 'express'
import OpenAI from 'openai'
import { protect } from '../middleware/auth.js'
import Embedding from '../models/Embedding.js'

const router = express.Router()
router.use(protect)

const openaiEnabled = Boolean(process.env.OPENAI_API_KEY)
const openai = openaiEnabled ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null

function cosine(a, b) {
  let dot = 0
  let na = 0
  let nb = 0
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    na += a[i] * a[i]
    nb += b[i] * b[i]
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) + 1e-10)
}

// ingest text and store embedding
router.post('/ingest', async (req, res) => {
  const { text, metadata } = req.body
  if (!text) return res.status(400).json({ message: 'Missing text' })

  let vector = []
  if (openaiEnabled) {
    try {
      const resp = await openai.embeddings.create({ model: process.env.OPENAI_EMBEDDING_MODEL || 'text-embedding-3-small', input: text })
      vector = resp.data?.[0]?.embedding || []
    } catch (err) {
      console.warn('OpenAI embedding error', err.message)
    }
  }

  if (!vector.length) {
    // fallback: simple hashing to small vector (not for production)
    vector = Array.from({ length: 8 }, (_, i) => (text.charCodeAt(i % text.length) || 0) / 255)
  }

  const emb = await Embedding.create({ user: req.user._id, text, metadata, vector })
  res.json(emb)
})

// query by text and return top-k similar
router.post('/query', async (req, res) => {
  const { query, k = 5 } = req.body
  if (!query) return res.status(400).json({ message: 'Missing query' })

  let qvec = []
  if (openaiEnabled) {
    try {
      const resp = await openai.embeddings.create({ model: process.env.OPENAI_EMBEDDING_MODEL || 'text-embedding-3-small', input: query })
      qvec = resp.data?.[0]?.embedding || []
    } catch (err) {
      console.warn('OpenAI embedding error', err.message)
    }
  }

  if (!qvec.length) {
    qvec = Array.from({ length: 8 }, (_, i) => (query.charCodeAt(i % query.length) || 0) / 255)
  }

  const docs = await Embedding.find({ user: req.user._id })
  const scored = docs.map((d) => ({ doc: d, score: cosine(qvec, d.vector) }))
  scored.sort((a, b) => b.score - a.score)
  res.json(scored.slice(0, k))
})

export default router
