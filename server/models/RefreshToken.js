import mongoose from 'mongoose'

const refreshTokenSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  token: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true },
  revokedAt: { type: Date },
  replacedByToken: { type: String },
  userAgent: { type: String },
  ipAddress: { type: String },
}, {
  timestamps: true,
})

refreshTokenSchema.virtual('isActive').get(function () {
  return !this.revokedAt && this.expiresAt > new Date()
})

refreshTokenSchema.set('toJSON', { virtuals: true })
refreshTokenSchema.set('toObject', { virtuals: true })

export default mongoose.model('RefreshToken', refreshTokenSchema)
