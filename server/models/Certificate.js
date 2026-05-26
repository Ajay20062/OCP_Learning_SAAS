import mongoose from 'mongoose'

const certificateSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  moduleId: { type: Number, required: true },
  title: { type: String, required: true },
  issuedAt: { type: Date, default: Date.now },
  status: { type: String, default: 'pending' },
  pdfUrl: { type: String },
})

certificateSchema.index({ user: 1, moduleId: 1 })

export default mongoose.model('Certificate', certificateSchema)
