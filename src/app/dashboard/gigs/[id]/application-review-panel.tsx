'use client'

import { useState, useTransition } from 'react'
import { updateApplicationStatus } from '@/app/actions/applications'
import { UserAvatar } from '@/components/user-avatar'
import type { Application, User } from '@/lib/db/schema'
import { Check, X, ChevronDown, ChevronUp, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

type EnrichedApp = Application & { student?: Partial<User> }

interface Props {
  applications: EnrichedApp[]
  gigId: string
}

export function ApplicationReviewPanel({ applications }: Props) {
  const [expanded, setExpanded] = useState<string | null>(null)

  return (
    <div className="space-y-3">
      {applications.map((app) => (
        <ApplicationRow
          key={app.id}
          app={app}
          isExpanded={expanded === app.id}
          onToggle={() => setExpanded(expanded === app.id ? null : app.id)}
        />
      ))}
    </div>
  )
}

function ApplicationRow({
  app,
  isExpanded,
  onToggle,
}: {
  app: EnrichedApp
  isExpanded: boolean
  onToggle: () => void
}) {
  const [isPending, startTransition] = useTransition()
  const [localStatus, setLocalStatus] = useState(app.status)

  const student = app.student

  const statusStyles: Record<string, string> = {
    pending: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
    accepted: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
    rejected: 'bg-red-500/10 text-red-500 border-red-500/20',
  }

  function handleStatus(newStatus: 'accepted' | 'rejected') {
    startTransition(async () => {
      const result = await updateApplicationStatus(app.id, newStatus)
      if (!result.error) setLocalStatus(newStatus)
    })
  }

  return (
    <div
      className="rounded-xl border border-border bg-card overflow-hidden transition-all duration-200"
      id={`application-row-${app.id}`}
    >
      {/* Summary row */}
      <div className="flex items-center gap-4 px-5 py-4">
        <UserAvatar profile={student ?? null} size="md" />

        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm truncate">
            {student?.fullName ?? 'Unknown Student'}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {student?.university ?? 'University not listed'} ·{' '}
            Applied {new Date(app.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
          </p>
        </div>

        {/* Status badge */}
        <span
          className={`shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full border ${statusStyles[localStatus]}`}
        >
          {localStatus}
        </span>

        {/* Action buttons */}
        {localStatus === 'pending' && (
          <div className="flex items-center gap-2 shrink-0">
            <Button
              size="sm"
              variant="outline"
              className="h-8 w-8 p-0 border-emerald-500/30 text-emerald-600 hover:bg-emerald-500/10"
              onClick={() => handleStatus('accepted')}
              disabled={isPending}
              id={`accept-btn-${app.id}`}
              title="Accept"
            >
              {isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-8 w-8 p-0 border-red-500/30 text-red-500 hover:bg-red-500/10"
              onClick={() => handleStatus('rejected')}
              disabled={isPending}
              id={`reject-btn-${app.id}`}
              title="Reject"
            >
              <X className="w-3.5 h-3.5" />
            </Button>
          </div>
        )}

        {/* Toggle expand */}
        <button
          onClick={onToggle}
          className="shrink-0 text-muted-foreground hover:text-foreground transition-colors"
          id={`toggle-expand-${app.id}`}
          aria-label="Toggle cover letter"
        >
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {/* Expanded detail */}
      {isExpanded && (
        <div className="border-t border-border px-5 py-4 space-y-4 bg-muted/30">
          {/* Skills */}
          {student?.skills && student.skills.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                Skills
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(student.skills as string[]).map((skill: string) => (
                  <span
                    key={skill}
                    className="text-xs px-2.5 py-0.5 rounded-full bg-violet-500/10 text-violet-600 font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Bio */}
          {student?.bio && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                Bio
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed">{student.bio}</p>
            </div>
          )}

          {/* Cover letter */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
              Cover Letter
            </p>
            <p className="text-sm leading-relaxed whitespace-pre-wrap border-l-2 border-violet-500/40 pl-4 text-muted-foreground italic">
              {app.coverLetter}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
