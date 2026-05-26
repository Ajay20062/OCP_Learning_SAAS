import nodemailer from 'nodemailer'

const transportConfig = process.env.EMAIL_HOST
  ? {
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT) || 587,
      secure: process.env.EMAIL_SECURE === 'true',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    }
  : null

const transporter = transportConfig ? nodemailer.createTransport(transportConfig) : null

export async function sendEmail({ to, subject, html, text }) {
  if (!transporter) {
    console.warn('Email transport not configured. Email content:')
    console.warn({ to, subject, text, html })
    return null
  }

  const info = await transporter.sendMail({
    from: process.env.EMAIL_FROM || 'no-reply@ocp-saas.com',
    to,
    subject,
    text,
    html,
  })

  return info
}

export function buildVerifyEmailTemplate(name, url) {
  return {
    subject: 'Verify your email for OCP SaaS',
    text: `Hi ${name},\n\nClick the link to verify your email: ${url}\n\nIf you did not sign up, ignore this email.`,
    html: `<p>Hi ${name},</p><p>Click the link below to verify your email for OCP SaaS:</p><p><a href="${url}">Verify Email</a></p><p>If you did not sign up, ignore this email.</p>`,
  }
}

export function buildResetPasswordTemplate(name, url) {
  return {
    subject: 'Reset your OCP SaaS password',
    text: `Hi ${name},\n\nReset your password by visiting: ${url}\n\nIf you did not request this, ignore this email.`,
    html: `<p>Hi ${name},</p><p>Reset your password by clicking the link below:</p><p><a href="${url}">Reset Password</a></p><p>If you did not request this, ignore this email.</p>`,
  }
}
