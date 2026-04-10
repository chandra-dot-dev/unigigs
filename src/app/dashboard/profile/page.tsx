import { getProfile } from '@/app/actions/auth'
import { redirect } from 'next/navigation'
import { ProfileForm } from './profile-form'

export const metadata = { title: 'Profile — UniGigs' }

export default async function ProfilePage() {
  const profile = await getProfile()
  if (!profile) redirect('/login')

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Profile</h1>
        <p className="text-muted-foreground text-sm mt-1">
          How others see you on UniGigs.
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6">
        <ProfileForm profile={profile} />
      </div>

      {/* Danger zone */}
      <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-6">
        <h2 className="text-sm font-semibold text-destructive mb-1">Danger Zone</h2>
        <p className="text-xs text-muted-foreground mb-4">
          Deleting your account is permanent and cannot be undone.
        </p>
        <button
          disabled
          className="text-xs px-4 py-2 rounded-lg border border-destructive/30 text-destructive opacity-50 cursor-not-allowed"
          id="profile-delete-btn"
        >
          Delete Account (coming soon)
        </button>
      </div>
    </div>
  )
}
