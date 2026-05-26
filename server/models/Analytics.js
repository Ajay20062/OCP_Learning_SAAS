import mongoose from 'mongoose'

const analyticsSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  studyMinutes: { type: Number, default: 0 },
  completedModules: { type: Number, default: 0 },
  focusedSessions: { type: Number, default: 0 },
  score: { type: Number, default: 0 },
})

analyticsSchema.index({ user: 1, date: -1 })

export default mongoose.model('Analytics', analyticsSchema)
