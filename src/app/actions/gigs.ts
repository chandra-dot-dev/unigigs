'use server'

import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { gigs, users } from '@/lib/db/schema'
import { eq, desc, and } from 'drizzle-orm'
import { requireUser } from '@/lib/dal'
import type { GigCategory, GigStatus, ActionState } from '@/lib/db/schema'

export async function createGig(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser()

  const title = formData.get('title') as string
  const description = formData.get('description') as string
  const category = formData.get('category') as GigCategory
  const budget = parseFloat(formData.get('budget') as string)
  const deadline = formData.get('deadline') as string
  const skills_raw = formData.get('skills') as string

  if (!title || !description || !category || isNaN(budget)) {
    return { error: 'Please fill in all required fields.' }
  }

  const skillsRequired = skills_raw
    ? skills_raw.split(',').map((s) => s.trim()).filter(Boolean)
    : null

  await db.insert(gigs).values({
    clientId: user.id,
    title,
    description,
    category,
    budget: budget.toString(),
    deadline: deadline || null,
    status: 'open',
    skillsRequired,
  })

  revalidatePath('/dashboard/gigs')
  return { success: 'Gig posted successfully!' }
}

export async function updateGigStatus(
  gigId: string,
  status: GigStatus
): Promise<ActionState> {
  const user = await requireUser()

  await db
    .update(gigs)
    .set({ status, updatedAt: new Date() })
    .where(and(eq(gigs.id, gigId), eq(gigs.clientId, user.id)))

  revalidatePath('/dashboard/gigs')
  return { success: 'Gig status updated.' }
}

export async function getGigs(filters?: {
  status?: GigStatus
  category?: GigCategory
  clientId?: string
}) {
  let conditions: import('drizzle-orm').SQL[] = []
  
  if (filters?.status) conditions.push(eq(gigs.status, filters.status))
  if (filters?.category) conditions.push(eq(gigs.category, filters.category))
  if (filters?.clientId) conditions.push(eq(gigs.clientId, filters.clientId))

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined

  // Using raw join to return matching shape
  const results = await db
    .select({
      gig: gigs,
      client: {
        id: users.id,
        full_name: users.fullName,
        avatar_url: users.avatarUrl,
        university: users.university,
      }
    })
    .from(gigs)
    .innerJoin(users, eq(gigs.clientId, users.id))
    .where(whereClause)
    .orderBy(desc(gigs.createdAt))

  return results.map(r => ({
    ...r.gig,
    // Provide budget as a number to match previous Supabase type if expected
    budget: parseFloat(r.gig.budget),
    client: r.client
  }))
}

export async function getGigById(id: string) {
  const [result] = await db
    .select({
      gig: gigs,
      client: {
        id: users.id,
        full_name: users.fullName,
        avatar_url: users.avatarUrl,
        university: users.university,
      }
    })
    .from(gigs)
    .innerJoin(users, eq(gigs.clientId, users.id))
    .where(eq(gigs.id, id))
    .limit(1)

  if (!result) return null

  return {
    ...result.gig,
    budget: parseFloat(result.gig.budget),
    client: result.client
  }
}
