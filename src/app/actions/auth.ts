'use server'

import { redirect } from 'next/navigation'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import { users, wallets } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { createSession, deleteSession } from '@/lib/session'
import { getCurrentUser } from '@/lib/dal'
import { sendWelcomeEmail } from '@/lib/email'
import type { ActionState } from '@/lib/db/schema'

// ─── Zod Schemas ─────────────────────────────────────────────────────────────

const SignupSchema = z.object({
  email: z.string().email('Please enter a valid email.').toLowerCase().trim(),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
  full_name: z.string().min(2, 'Full name must be at least 2 characters.').trim(),
  role: z.enum(['student', 'client'], { error: 'Role must be student or client.' }),
  university: z.string().optional(),
})

const LoginSchema = z.object({
  email: z.string().email('Please enter a valid email.').toLowerCase().trim(),
  password: z.string().min(1, 'Password is required.'),
})

// ─── Actions ─────────────────────────────────────────────────────────────────

export async function signup(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const raw = {
    email: formData.get('email'),
    password: formData.get('password'),
    full_name: formData.get('full_name'),
    role: formData.get('role'),
    university: formData.get('university'),
  }

  const parsed = SignupSchema.safeParse(raw)
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message ?? 'Invalid input.'
    return { error: msg }
  }

  const { email, password, full_name, role, university } = parsed.data

  // Check duplicate email
  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1)

  if (existing) {
    return { error: 'An account with this email already exists.' }
  }

  // Hash password
  const passwordHash = await bcrypt.hash(password, 12)

  // Insert user
  const [newUser] = await db
    .insert(users)
    .values({
      email,
      passwordHash,
      fullName: full_name,
      role,
      university: university ?? null,
      emailVerified: true, // Using Resend welcome email; no confirmation gate
    })
    .returning({ id: users.id, role: users.role })

  if (!newUser) {
    return { error: 'Could not create account. Please try again.' }
  }

  // Create default wallet
  await db.insert(wallets).values({ userId: newUser.id }).onConflictDoNothing()

  // Send welcome email (non-blocking)
  sendWelcomeEmail(email, full_name)

  // Create session cookie
  await createSession(newUser.id, newUser.role as 'student' | 'client')

  redirect('/dashboard')
}

export async function login(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const raw = {
    email: formData.get('email'),
    password: formData.get('password'),
  }

  const parsed = LoginSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid input.' }
  }

  const { email, password } = parsed.data

  const [user] = await db
    .select({ id: users.id, passwordHash: users.passwordHash, role: users.role })
    .from(users)
    .where(eq(users.email, email))
    .limit(1)

  if (!user) {
    return { error: 'Invalid email or password.' }
  }

  const valid = await bcrypt.compare(password, user.passwordHash)
  if (!valid) {
    return { error: 'Invalid email or password.' }
  }

  await createSession(user.id, user.role as 'student' | 'client')
  redirect('/dashboard')
}

export async function logout() {
  await deleteSession()
  redirect('/login')
}

export async function getProfile() {
  return getCurrentUser()
}
