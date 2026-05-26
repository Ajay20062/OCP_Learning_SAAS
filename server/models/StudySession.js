import mongoose from 'mongoose'

const studySessionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  moduleId: { type: Number, required: true },
  duration: { type: Number, required: true, min: 0 },
  completedTopics: { type: [String], default: [] },
  focusScore: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
})

studySessionSchema.index({ user: 1, moduleId: 1, createdAt: -1 })

export default mongoose.model('StudySession', studySessionSchema)
