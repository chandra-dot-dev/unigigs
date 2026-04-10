import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import type { Application, ApplicationStatus, Gig, User } from '@/lib/db/schema'
import { Clock, DollarSign } from 'lucide-react'

interface ApplicationCardProps {
  application: Application & { gig?: Partial<Gig> & { client?: Partial<User> } }
}

export function ApplicationCard({ application }: ApplicationCardProps) {
  const gig = application.gig

  return (
    <div
      id={`application-card-${application.id}`}
      className="rounded-xl border border-border bg-card p-5 hover:border-border/80 transition-all duration-200"
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <div>
          <Link
            href={`/dashboard/gigs/${application.gigId}`}
            className="font-semibold text-base text-foreground hover:text-violet-500 transition-colors"
          >
            {gig?.title ?? 'Untitled Gig'}
          </Link>
          {gig?.client && (
            <p className="text-xs text-muted-foreground mt-0.5">
              by {gig.client.fullName}
            </p>
          )}
        </div>
        <Badge variant={application.status as ApplicationStatus}>
          {application.status}
        </Badge>
      </div>

      <p className="text-sm text-muted-foreground line-clamp-2 mt-3 mb-4 border-l-2 border-border pl-3 italic">
        {application.coverLetter}
      </p>

      <div className="flex items-center gap-4 text-sm text-muted-foreground">
        {gig?.budget && (
          <span className="flex items-center gap-1 font-medium text-foreground">
            <DollarSign className="w-3.5 h-3.5 text-emerald-500" />
            ₹{gig.budget.toLocaleString()}
          </span>
        )}
        <span className="flex items-center gap-1">
          <Clock className="w-3.5 h-3.5" />
          Applied {new Date(application.createdAt).toLocaleDateString()}
        </span>
      </div>
    </div>
  )
}
