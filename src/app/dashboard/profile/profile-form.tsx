'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { UserAvatar } from '@/components/user-avatar'
import { Loader2, CheckCircle, Pencil, X } from 'lucide-react'
import type { User } from '@/lib/db/schema'
import { updateProfile } from '@/app/actions/profile'

interface Props {
  profile: Omit<User, 'passwordHash'>
}

export function ProfileForm({ profile }: Props) {
  const [editing, setEditing] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [skillsInput, setSkillsInput] = useState(profile.skills?.join(', ') ?? '')

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    fd.append('skills', skillsInput)

    startTransition(async () => {
      setError(null)
      const res = await updateProfile({}, fd)

      if (res?.error) {
        setError(res.error)
      } else {
        setSuccess(true)
        setEditing(false)
        setTimeout(() => setSuccess(false), 3000)
      }
    })
  }

  return (
    <div className="space-y-6">
      {/* Avatar + name header */}
      <div className="flex items-center gap-5">
        <UserAvatar profile={profile} size="lg" />
        <div>
          <h2 className="text-lg font-bold">{profile.fullName}</h2>
          <p className="text-sm text-muted-foreground capitalize">
            {profile.role} {profile.university ? `· ${profile.university}` : ''}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">{profile.email}</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="ml-auto"
          onClick={() => setEditing(!editing)}
          id="profile-edit-btn"
        >
          {editing ? (
            <>
              <X className="w-3.5 h-3.5 mr-1.5" /> Cancel
            </>
          ) : (
            <>
              <Pencil className="w-3.5 h-3.5 mr-1.5" /> Edit Profile
            </>
          )}
        </Button>
      </div>

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600">
          <CheckCircle className="w-4 h-4 shrink-0" />
          Profile updated successfully!
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {editing ? (
        <form onSubmit={handleSubmit} className="space-y-5" id="profile-form">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="profile-full-name">Full Name</Label>
              <Input
                id="profile-full-name"
                name="full_name"
                defaultValue={profile.fullName ?? ''}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="profile-university">University</Label>
              <Input
                id="profile-university"
                name="university"
                defaultValue={profile.university ?? ''}
                placeholder="e.g. IIT Bombay"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="profile-bio">Bio</Label>
            <Textarea
              id="profile-bio"
              name="bio"
              rows={4}
              defaultValue={profile.bio ?? ''}
              placeholder="Tell clients and students a bit about yourself..."
            />
          </div>

          {profile.role === 'student' && (
            <div className="space-y-1.5">
              <Label htmlFor="profile-skills">Skills</Label>
              <Input
                id="profile-skills"
                value={skillsInput}
                onChange={(e) => setSkillsInput(e.target.value)}
                placeholder="React, Figma, Python (comma-separated)"
              />
              <p className="text-xs text-muted-foreground">Separate skills with commas.</p>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="profile-website">Website / Portfolio</Label>
            <Input
              id="profile-website"
              name="website"
              type="url"
              defaultValue={profile.website ?? ''}
              placeholder="https://yourportfolio.com"
            />
          </div>

          <Button
            type="submit"
            disabled={isPending}
            className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white border-0 shadow-sm shadow-violet-500/20"
            id="profile-save-btn"
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving…
              </>
            ) : (
              'Save Changes'
            )}
          </Button>
        </form>
      ) : (
        /* Read-only view */
        <div className="space-y-5">
          <InfoRow label="Bio" value={profile.bio ?? 'No bio added yet.'} />
          {profile.role === 'student' && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                Skills
              </p>
              {profile.skills && profile.skills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {profile.skills.map((s) => (
                    <span
                      key={s}
                      className="text-xs px-3 py-1 rounded-full bg-violet-500/10 text-violet-600 font-medium"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No skills added yet.</p>
              )}
            </div>
          )}
          <InfoRow label="University" value={profile.university ?? 'Not set'} />
          <InfoRow label="Website" value={profile.website ?? 'Not set'} />
        </div>
      )}
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">
        {label}
      </p>
      <p className="text-sm">{value}</p>
    </div>
  )
}
