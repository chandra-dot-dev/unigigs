import 'server-only'
import { db } from '@/lib/db'
import { users } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { getSession } from '@/lib/session'
import { redirect } from 'next/navigation'
import type { User } from '@/lib/db/schema'

/**
 * Data Access Layer — always call this to get the authenticated user.
 * Returns null if not authenticated (does NOT redirect).
 */
export async function verifySession(): Promise<{ userId: string; role: 'student' | 'client' } | null> {
  const session = await getSession()
  if (!session?.userId) return null
  return { userId: session.userId, role: session.role }
}

/**
 * Gets the full user profile (excludes password hash).
 * Returns null if not authenticated.
 */
export async function getCurrentUser(): Promise<Omit<User, 'passwordHash'> | null> {
  const session = await verifySession()
  if (!session) return null

  const [user] = await db
    .select({
      id: users.id,
      email: users.email,
      fullName: users.fullName,
      role: users.role,
      university: users.university,
      bio: users.bio,
      skills: users.skills,
      avatarUrl: users.avatarUrl,
      website: users.website,
      emailVerified: users.emailVerified,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
    })
    .from(users)
    .where(eq(users.id, session.userId))
    .limit(1)

  return user ?? null
}

/**
 * Same as getCurrentUser but redirects to /login if not authenticated.
 * Use this in protected Server Components / Server Actions.
 */
export async function requireUser(): Promise<Omit<User, 'passwordHash'>> {
  const user = await getCurrentUser()
  if (!user) redirect('/login')
  return user
}
