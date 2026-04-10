import { getProfile } from '@/app/actions/auth'
import { getConversations } from '@/app/actions/profile'
import { redirect } from 'next/navigation'
import { MessagesClient } from './messages-client'

export const metadata = { title: 'Messages — UniGigs' }

export default async function MessagesPage() {
  const profile = await getProfile()
  if (!profile) redirect('/login')

  const conversations = await getConversations()

  return (
    <MessagesClient
      currentProfileId={profile.id}
      initialConversations={conversations.map(c => ({
        id: c.id,
        fullName: c.full_name,
        avatarUrl: c.avatar_url
      }))}
    />
  )
}
