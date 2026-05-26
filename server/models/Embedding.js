import mongoose from 'mongoose'

const embeddingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true },
  metadata: { type: Object },
  vector: { type: [Number], required: true },
  createdAt: { type: Date, default: Date.now },
})

embeddingSchema.index({ user: 1 })

export default mongoose.model('Embedding', embeddingSchema)
