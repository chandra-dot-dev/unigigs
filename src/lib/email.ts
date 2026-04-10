import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY!)
const FROM = process.env.RESEND_FROM_EMAIL ?? 'onboarding@resend.dev'

export async function sendWelcomeEmail(to: string, name: string) {
  try {
    await resend.emails.send({
      from: FROM,
      to,
      subject: 'Welcome to UniGigs!',
      html: `
        <div style="font-family:Inter,sans-serif;max-width:520px;margin:auto;padding:40px 24px;background:#0f172a;color:#f1f5f9;border-radius:12px">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:32px">
            <div style="width:32px;height:32px;background:linear-gradient(135deg,#7c3aed,#4f46e5);border-radius:8px;display:flex;align-items:center;justify-content:center">
              <span style="color:white;font-weight:bold;font-size:14px">U</span>
            </div>
            <span style="font-size:18px;font-weight:700">UniGigs</span>
          </div>
          <h1 style="font-size:24px;font-weight:700;margin:0 0 12px">Welcome, ${name}! 🎉</h1>
          <p style="color:#94a3b8;line-height:1.6;margin:0 0 24px">
            Your UniGigs account is ready. Start exploring micro-gigs from talented university students, or post your first gig today.
          </p>
          <a href="${process.env.NEXT_PUBLIC_SITE_URL}/dashboard" 
             style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#4f46e5);color:white;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600">
            Go to Dashboard →
          </a>
          <p style="color:#475569;font-size:12px;margin-top:32px">You're receiving this because you signed up at UniGigs.</p>
        </div>
      `,
    })
  } catch (err) {
    // Email failures should never crash the signup flow
    console.error('[Email] Failed to send welcome email:', err)
  }
}

export async function sendPasswordResetEmail(to: string, resetUrl: string) {
  try {
    await resend.emails.send({
      from: FROM,
      to,
      subject: 'Reset your UniGigs password',
      html: `
        <div style="font-family:Inter,sans-serif;max-width:520px;margin:auto;padding:40px 24px;background:#0f172a;color:#f1f5f9;border-radius:12px">
          <h1 style="font-size:24px;font-weight:700;margin:0 0 12px">Reset your password</h1>
          <p style="color:#94a3b8;line-height:1.6;margin:0 0 24px">
            Click the link below to reset your password. This link expires in 1 hour.
          </p>
          <a href="${resetUrl}" 
             style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#4f46e5);color:white;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600">
            Reset Password →
          </a>
          <p style="color:#475569;font-size:12px;margin-top:32px">If you didn't request this, you can safely ignore this email.</p>
        </div>
      `,
    })
  } catch (err) {
    console.error('[Email] Failed to send reset email:', err)
  }
}
