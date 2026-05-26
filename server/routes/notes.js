import express from 'express'
import OpenAI from 'openai'
import { protect } from '../middleware/auth.js'
import Note from '../models/Note.js'

const router = express.Router()
router.use(protect)

const openaiEnabled = Boolean(process.env.OPENAI_API_KEY)
const openai = openaiEnabled ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null

router.get('/', async (req, res) => {
  const notes = await Note.find({ user: req.user._id }).sort({ createdAt: -1 })
  res.json(notes)
})

router.post('/generate', async (req, res) => {
  const { moduleId, prompt } = req.body
  if (!moduleId || !prompt) {
    return res.status(400).json({ message: 'moduleId and prompt are required' })
  }

  let content = `AI-generated notes for module ${moduleId}: ${prompt.trim().slice(0, 120)}...`

  if (openaiEnabled) {
    try {
      const response = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are an AI assistant that writes concise learning notes and summaries.',
          },
          {
            role: 'user',
            content: `Write study notes for module ${moduleId} with the following focus: ${prompt}`,
          },
        ],
        max_tokens: 450,
      })
      content = response.choices?.[0]?.message?.content || content
    } catch (error) {
      console.warn('OpenAI generate notes error:', error.message)
    }
  }

  const note = await Note.create({
    user: req.user._id,
    moduleId,
    title: `Quick notes for module ${moduleId}`,
    content,
  })

  res.json(note)
})

export default router
