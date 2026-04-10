import { getProfile } from '@/app/actions/auth'
import { getMyApplications } from '@/app/actions/applications'
import { ApplicationCard } from '@/components/application-card'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { FileText, Briefcase } from 'lucide-react'

export const metadata = { title: 'My Applications — UniGigs' }

export default async function ApplicationsPage() {
  const profile = await getProfile()
  if (!profile) redirect('/login')
  if (profile.role !== 'student') redirect('/dashboard')

  const applications = await getMyApplications()

  const pending = applications.filter((a) => a.status === 'pending')
  const accepted = applications.filter((a) => a.status === 'accepted')
  const rejected = applications.filter((a) => a.status === 'rejected')

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Applications</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {applications.length} application{applications.length !== 1 ? 's' : ''} submitted
        </p>
      </div>

      {/* Summary pills */}
      {applications.length > 0 && (
        <div className="flex flex-wrap gap-3">
          <SummaryPill label="Pending" count={pending.length} color="amber" />
          <SummaryPill label="Accepted" count={accepted.length} color="emerald" />
          <SummaryPill label="Rejected" count={rejected.length} color="red" />
        </div>
      )}

      {/* Applications */}
      {applications.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-16 text-center">
          <FileText className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
          <p className="font-semibold text-muted-foreground">No applications yet</p>
          <p className="text-sm text-muted-foreground/70 mt-1">
            Browse open gigs and submit your first application.
          </p>
          <Button asChild className="mt-6" id="applications-browse-btn">
            <Link href="/dashboard/gigs">
              <Briefcase className="w-4 h-4 mr-1.5" />
              Browse Gigs
            </Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {applications.map((app) => (
            // @ts-expect-error ignoring temp mismatched types
            <ApplicationCard key={app.id} application={app} />
          ))}
        </div>
      )}
    </div>
  )
}

function SummaryPill({
  label,
  count,
  color,
}: {
  label: string
  count: number
  color: 'amber' | 'emerald' | 'red'
}) {
  const styles = {
    amber: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
    emerald: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
    red: 'bg-red-500/10 text-red-500 border-red-500/20',
  }
  return (
    <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-medium ${styles[color]}`}>
      <span className="text-base font-bold">{count}</span>
      {label}
    </div>
  )
}
