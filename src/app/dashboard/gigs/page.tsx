import { getProfile } from '@/app/actions/auth'
import { getGigs } from '@/app/actions/gigs'
import { GigCard } from '@/components/gig-card'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { PlusCircle, Briefcase } from 'lucide-react'
import type { GigCategory, GigStatus } from '@/lib/db/schema'

export const metadata = { title: 'Gigs — UniGigs' }

const categoryOptions: { value: GigCategory | ''; label: string }[] = [
  { value: '', label: 'All Categories' },
  { value: 'web_dev', label: 'Web Dev' },
  { value: 'design', label: 'Design' },
  { value: 'writing', label: 'Writing' },
  { value: 'video', label: 'Video' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'data', label: 'Data' },
  { value: 'tutoring', label: 'Tutoring' },
  { value: 'other', label: 'Other' },
]

const statusOptions: { value: GigStatus | ''; label: string }[] = [
  { value: '', label: 'All Statuses' },
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

export default async function GigsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; status?: string }>
}) {
  const profile = await getProfile()
  if (!profile) redirect('/login')

  const params = await searchParams
  const isClient = profile.role === 'client'

  const filters: Parameters<typeof getGigs>[0] = {}
  if (isClient) filters.clientId = profile.id
  else filters.status = 'open'

  if (params.category) filters.category = params.category as GigCategory
  if (isClient && params.status) filters.status = params.status as GigStatus

  const gigs = await getGigs(filters)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {isClient ? 'My Gigs' : 'Browse Gigs'}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {isClient
              ? `${gigs.length} gig${gigs.length !== 1 ? 's' : ''} posted`
              : `${gigs.length} open gig${gigs.length !== 1 ? 's' : ''} available`}
          </p>
        </div>
        {isClient && (
          <Button
            asChild
            className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white border-0 shadow-sm shadow-violet-500/20"
            id="gigs-post-btn"
          >
            <Link href="/dashboard/gigs/new">
              <PlusCircle className="w-4 h-4 mr-1.5" />
              Post a Gig
            </Link>
          </Button>
        )}
      </div>

      {/* Filters */}
      <form className="flex flex-wrap gap-3" id="gigs-filter-form">
        <select
          name="category"
          defaultValue={params.category ?? ''}
          className="h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          id="gigs-category-filter"
        >
          {categoryOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {isClient && (
          <select
            name="status"
            defaultValue={params.status ?? ''}
            className="h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            id="gigs-status-filter"
          >
            {statusOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        )}

        <Button type="submit" variant="outline" size="sm" className="h-9" id="gigs-filter-btn">
          Filter
        </Button>
      </form>

      {/* Grid */}
      {gigs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-16 text-center">
          <Briefcase className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
          <p className="font-semibold text-muted-foreground">No gigs found</p>
          <p className="text-sm text-muted-foreground/70 mt-1">
            {isClient
              ? 'Post your first gig to attract talented students.'
              : 'No open gigs match your filters. Try adjusting them.'}
          </p>
          {isClient && (
            <Button asChild className="mt-6" id="gigs-empty-post-btn">
              <Link href="/dashboard/gigs/new">Post your first gig</Link>
            </Button>
          )}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {gigs.map((gig) => (
            <GigCard key={gig.id} gig={gig as any} showApplicants={isClient} />
          ))}
        </div>
      )}
    </div>
  )
}
