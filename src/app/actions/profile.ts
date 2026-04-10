'use server'

import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { users, messages } from '@/lib/db/schema'
import { eq, or, and, desc, asc } from 'drizzle-orm'
import { requireUser } from '@/lib/dal'
import type { ActionState } from '@/lib/db/schema'

export async function updateProfile(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser()

  const full_name = formData.get('full_name') as string
  const bio = formData.get('bio') as string
  const university = formData.get('university') as string
  const website = formData.get('website') as string
  const skills_raw = formData.get('skills') as string

  const skills = skills_raw
    ? skills_raw.split(',').map((s) => s.trim()).filter(Boolean)
    : null

  await db
    .update(users)
    .set({
      fullName: full_name || user.fullName, // keep existing if empty
      bio: bio || null,
      university: university || null,
      website: website || null,
      skills,
      updatedAt: new Date(),
    })
    .where(eq(users.id, user.id))

  revalidatePath('/dashboard/profile')
  return { success: 'Profile updated successfully!' }
}

export async function sendMessage(
  receiverId: string,
  content: string
): Promise<ActionState> {
  const user = await requireUser()

  if (!content.trim()) return { error: 'Message cannot be empty.' }

  await db.insert(messages).values({
    senderId: user.id,
    receiverId,
    content: content.trim(),
  })

  revalidatePath('/dashboard/messages')
  return { success: 'Message sent.' }
}

export async function getConversations() {
  const user = await requireUser()

  // Instead of a complex ORM query with aliases, we fetch raw messages matching the user 
  // and join sender+receiver details, then process in TS to keep it clean.
  
  const rawMsgs = await db
    .select({
      id: messages.id,
      senderId: messages.senderId,
      receiverId: messages.receiverId,
    })
    .from(messages)
    .where(or(eq(messages.senderId, user.id), eq(messages.receiverId, user.id)))
    .orderBy(desc(messages.createdAt))

  // Find unique conversation partners
  const partnerIds = new Set<string>()
  rawMsgs.forEach(m => {
    if (m.senderId !== user.id) partnerIds.add(m.senderId)
    if (m.receiverId !== user.id) partnerIds.add(m.receiverId)
  })

  if (partnerIds.size === 0) return []

  const ArrayPartnerIds = Array.from(partnerIds)
  
  // This approach mimics the `distinct` conversations list
  let partners = []
  // For small limits we can query each or use `inArray`. Doing simple iteration for fallback
  for (const pid of ArrayPartnerIds) {
    const [partnerInfo] = await db
      .select({ id: users.id, full_name: users.fullName, avatar_url: users.avatarUrl })
      .from(users)
      .where(eq(users.id, pid))
      .limit(1)
    
    if (partnerInfo) {
      partners.push(partnerInfo)
    }
  }

  return partners
}

export async function getConversationWith(otherId: string) {
  const user = await requireUser()

  const rawMsgs = await db
    .select({
      msg: messages,
      sender: {
        id: users.id,
        full_name: users.fullName,
        avatar_url: users.avatarUrl,
      }
    })
    .from(messages)
    .innerJoin(users, eq(messages.senderId, users.id))
    .where(
      or(
        and(eq(messages.senderId, user.id), eq(messages.receiverId, otherId)),
        and(eq(messages.senderId, otherId), eq(messages.receiverId, user.id))
      )
    )
    .orderBy(asc(messages.createdAt))

  return rawMsgs.map(r => ({
    ...r.msg,
    sender: r.sender
  }))
}
