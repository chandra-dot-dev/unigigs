'use server'

import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { applications, gigs, users } from '@/lib/db/schema'
import { eq, desc, and } from 'drizzle-orm'
import { requireUser } from '@/lib/dal'
import type { ApplicationStatus, ActionState } from '@/lib/db/schema'

export async function applyToGig(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser()

  const gig_id = formData.get('gig_id') as string
  const cover_letter = formData.get('cover_letter') as string

  if (!gig_id || !cover_letter) {
    return { error: 'Cover letter is required.' }
  }

  // Check not already applied
  const [existing] = await db
    .select({ id: applications.id })
    .from(applications)
    .where(and(eq(applications.gigId, gig_id), eq(applications.studentId, user.id)))
    .limit(1)

  if (existing) {
    return { error: 'You have already applied to this gig.' }
  }

  await db.insert(applications).values({
    gigId: gig_id,
    studentId: user.id,
    coverLetter: cover_letter,
    status: 'pending',
  })

  revalidatePath(`/dashboard/gigs/${gig_id}`)
  return { success: 'Application submitted!' }
}

export async function updateApplicationStatus(
  applicationId: string,
  status: ApplicationStatus
): Promise<ActionState> {
  const user = await requireUser()

  // Ensure security: Only gig client owner can update it
  const [app] = await db
    .select({ gigClientId: gigs.clientId })
    .from(applications)
    .innerJoin(gigs, eq(applications.gigId, gigs.id))
    .where(eq(applications.id, applicationId))
    .limit(1)

  if (!app || app.gigClientId !== user.id) {
    return { error: 'Unauthorized.' }
  }

  await db
    .update(applications)
    .set({ status, updatedAt: new Date() })
    .where(eq(applications.id, applicationId))

  revalidatePath('/dashboard/gigs')
  revalidatePath('/dashboard/applications')
  return { success: 'Application status updated.' }
}

export async function getMyApplications() {
  const user = await requireUser()

  const results = await db
    .select({
      app: applications,
      gig: {
        id: gigs.id,
        title: gigs.title,
        budget: gigs.budget,
        status: gigs.status,
        deadline: gigs.deadline,
      },
      client: {
        full_name: users.fullName,
      }
    })
    .from(applications)
    .innerJoin(gigs, eq(applications.gigId, gigs.id))
    .innerJoin(users, eq(gigs.clientId, users.id))
    .where(eq(applications.studentId, user.id))
    .orderBy(desc(applications.createdAt))

  return results.map(r => ({
    ...r.app,
    gig: {
      ...r.gig,
      budget: parseFloat(r.gig.budget),
      client: r.client
    }
  }))
}

export async function getGigApplications(gigId: string) {
  const results = await db
    .select({
      app: applications,
      student: {
        id: users.id,
        full_name: users.fullName,
        avatar_url: users.avatarUrl,
        university: users.university,
        skills: users.skills,
        bio: users.bio,
      }
    })
    .from(applications)
    .innerJoin(users, eq(applications.studentId, users.id))
    .where(eq(applications.gigId, gigId))
    .orderBy(desc(applications.createdAt))

  return results.map(r => ({
    ...r.app,
    student: r.student
  }))
}
