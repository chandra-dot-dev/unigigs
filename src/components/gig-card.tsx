import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import type { Gig, GigCategory, GigStatus, User } from '@/lib/db/schema'
import { Clock, DollarSign, Users } from 'lucide-react'

const categoryLabels: Record<GigCategory, string> = {
  web_dev: 'Web Dev',
  design: 'Design',
  writing: 'Writing',
  video: 'Video',
  marketing: 'Marketing',
  data: 'Data',
  tutoring: 'Tutoring',
  other: 'Other',
}

function formatDeadline(dateStr: string | null) {
  if (!dateStr) return null
  const date = new Date(dateStr)
  const now = new Date()
  const diffDays = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  if (diffDays < 0) return 'Expired'
  if (diffDays === 0) return 'Due today'
  if (diffDays === 1) return '1 day left'
  return `${diffDays} days left`
}

interface GigCardProps {
  gig: Gig & { client?: Partial<User>; application_count?: number }
  showApplicants?: boolean
}

export function GigCard({ gig, showApplicants }: GigCardProps) {
  const deadlineText = formatDeadline(gig.deadline)

  return (
    <Link
      href={`/dashboard/gigs/${gig.id}`}
      id={`gig-card-${gig.id}`}
      className="group block rounded-xl border border-border bg-card p-5 hover:border-violet-500/50 hover:shadow-lg hover:shadow-violet-500/5 transition-all duration-200"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <h3 className="font-semibold text-base text-foreground group-hover:text-violet-500 transition-colors line-clamp-1">
          {gig.title}
        </h3>
        <Badge variant={gig.status as GigStatus}>{gig.status.replace('_', ' ')}</Badge>
      </div>

      <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
        {gig.description}
      </p>

      <div className="flex flex-wrap gap-1.5 mb-4">
        <Badge variant="secondary">{categoryLabels[gig.category]}</Badge>
        {gig.skillsRequired?.slice(0, 3).map((skill) => (
          <Badge key={skill} variant="outline" className="text-xs">
            {skill}
          </Badge>
        ))}
      </div>

      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-3 text-muted-foreground">
          <span className="flex items-center gap-1 font-medium text-foreground">
            <DollarSign className="w-3.5 h-3.5 text-emerald-500" />
            ₹{gig.budget.toLocaleString()}
          </span>
          {deadlineText && (
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {deadlineText}
            </span>
          )}
          {showApplicants && typeof gig.application_count === 'number' && (
            <span className="flex items-center gap-1">
              <Users className="w-3.5 h-3.5" />
              {gig.application_count}
            </span>
          )}
        </div>
        {gig.client && (
          <span className="text-xs text-muted-foreground truncate max-w-[120px]">
            {gig.client.fullName}
          </span>
        )}
      </div>
    </Link>
  )
}
