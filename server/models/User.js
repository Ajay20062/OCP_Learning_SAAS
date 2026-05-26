import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['student', 'instructor', 'admin'], default: 'student' },
  verified: { type: Boolean, default: false },
  avatar: { type: String },
  streak: { type: Number, default: 0 },
  xp: { type: Number, default: 0 },
  subscriptionPlan: { type: String, default: 'starter' },
  lastActive: { type: Date, default: Date.now },
  stripeCustomerId: { type: String },
  passwordResetToken: { type: String },
  passwordResetExpires: { type: Date },
  emailVerifyToken: { type: String },
  emailVerifyExpires: { type: Date },
  lockUntil: { type: Date },
  failedLoginAttempts: { type: Number, default: 0 },
  subscription: { type: Object, default: {} },
}, {
  timestamps: true,
})

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next()
  this.password = await bcrypt.hash(this.password, 10)
  next()
})

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password)
}

export default mongoose.model('User', userSchema)
