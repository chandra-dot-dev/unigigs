import { getProfile } from '@/app/actions/auth'
import { getGigs } from '@/app/actions/gigs'
import { getMyApplications } from '@/app/actions/applications'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import {
  Briefcase,
  FileText,
  ArrowRight,
  TrendingUp,
  Clock,
  CheckCircle,
  PlusCircle,
  Zap,
} from 'lucide-react'

export const metadata = {
  title: 'Dashboard — UniGigs',
}

export default async function DashboardPage() {
  const profile = await getProfile()
  if (!profile) redirect('/login')

  const isClient = profile.role === 'client'

  // Fetch data based on role
  const [gigs, applications] = await Promise.all([
    isClient ? getGigs({ clientId: profile.id }) : getGigs({ status: 'open' }),
    !isClient ? getMyApplications() : Promise.resolve([]),
  ])

  const openGigs = gigs.filter((g) => g.status === 'open')
  const myGigsTotal = isClient ? gigs.length : 0
  const pendingApplications = applications.filter((a) => a.status === 'pending').length
  const acceptedApplications = applications.filter((a) => a.status === 'accepted').length

  const greeting = getGreeting()

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs text-violet-500 mb-3 font-medium">
          <Zap className="w-3 h-3" />
          {greeting}
        </div>
        <h1 className="text-2xl font-bold tracking-tight">
          Welcome back, {profile.fullName?.split(' ')[0]} 👋
        </h1>
        <p className="text-muted-foreground mt-1">
          {isClient
            ? 'Manage your gigs and review student applications.'
            : 'Discover new gigs and track your applications.'}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {isClient ? (
          <>
            <StatCard
              label="Total Gigs Posted"
              value={myGigsTotal}
              icon={Briefcase}
              color="text-violet-500"
              bg="bg-violet-500/10"
            />
            <StatCard
              label="Open Gigs"
              value={openGigs.length}
              icon={TrendingUp}
              color="text-emerald-500"
              bg="bg-emerald-500/10"
            />
            <StatCard
              label="Total Budget"
              value={`₹${gigs.reduce((s, g) => s + Number(g.budget), 0).toLocaleString()}`}
              icon={CheckCircle}
              color="text-amber-500"
              bg="bg-amber-500/10"
              wide
            />
          </>
        ) : (
          <>
            <StatCard
              label="Open Gigs Available"
              value={openGigs.length}
              icon={Briefcase}
              color="text-violet-500"
              bg="bg-violet-500/10"
            />
            <StatCard
              label="Pending Applications"
              value={pendingApplications}
              icon={Clock}
              color="text-amber-500"
              bg="bg-amber-500/10"
            />
            <StatCard
              label="Accepted"
              value={acceptedApplications}
              icon={CheckCircle}
              color="text-emerald-500"
              bg="bg-emerald-500/10"
              wide
            />
          </>
        )}
      </div>

      {/* Quick actions */}
      <div className="grid sm:grid-cols-2 gap-4">
        {isClient ? (
          <>
            <QuickCard
              title="Post a new gig"
              desc="Reach hundreds of skilled university students instantly."
              href="/dashboard/gigs/new"
              cta="Post Gig"
              icon={PlusCircle}
              accent
            />
            <QuickCard
              title="View all gigs"
              desc="Manage your open, in-progress, and completed gigs."
              href="/dashboard/gigs"
              cta="View Gigs"
              icon={Briefcase}
            />
          </>
        ) : (
          <>
            <QuickCard
              title="Browse open gigs"
              desc="Find micro-gigs that match your skills and interests."
              href="/dashboard/gigs"
              cta="Browse Gigs"
              icon={Briefcase}
              accent
            />
            <QuickCard
              title="My applications"
              desc="Track the status of your submitted applications."
              href="/dashboard/applications"
              cta="View Applications"
              icon={FileText}
            />
          </>
        )}
      </div>

      {/* Recent gigs preview */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold tracking-tight">
            {isClient ? 'Recent gigs you posted' : 'Recently opened gigs'}
          </h2>
          <Link
            href="/dashboard/gigs"
            className="text-sm text-violet-500 hover:text-violet-400 flex items-center gap-1 transition-colors"
          >
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {gigs.length === 0 ? (
          <EmptyState isClient={isClient} />
        ) : (
          <div className="space-y-3">
            {gigs.slice(0, 4).map((gig) => (
              <Link
                key={gig.id}
                href={`/dashboard/gigs/${gig.id}`}
                className="flex items-center justify-between rounded-xl border border-border bg-card p-4 hover:border-violet-500/40 hover:shadow-sm transition-all duration-150 group"
                id={`dashboard-gig-${gig.id}`}
              >
                <div className="min-w-0">
                  <p className="font-medium text-sm group-hover:text-violet-500 transition-colors truncate">
                    {gig.title}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5 capitalize">
                    {gig.category.replace('_', ' ')} · ₹{Number(gig.budget).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-2 ml-4 shrink-0">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      gig.status === 'open'
                        ? 'bg-emerald-500/10 text-emerald-600'
                        : gig.status === 'in_progress'
                        ? 'bg-amber-500/10 text-amber-600'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {gig.status.replace('_', ' ')}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-violet-500 transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

function StatCard({
  label,
  value,
  icon: Icon,
  color,
  bg,
  wide,
}: {
  label: string
  value: number | string
  icon: React.ElementType
  color: string
  bg: string
  wide?: boolean
}) {
  return (
    <div
      className={`rounded-xl border border-border bg-card p-5 ${wide ? 'col-span-2 lg:col-span-1' : ''}`}
    >
      <div className={`w-9 h-9 rounded-lg ${bg} flex items-center justify-center mb-3`}>
        <Icon className={`w-4.5 h-4.5 ${color}`} />
      </div>
      <div className="text-2xl font-bold tracking-tight">{value}</div>
      <div className="text-sm text-muted-foreground mt-0.5">{label}</div>
    </div>
  )
}

function QuickCard({
  title,
  desc,
  href,
  cta,
  icon: Icon,
  accent,
}: {
  title: string
  desc: string
  href: string
  cta: string
  icon: React.ElementType
  accent?: boolean
}) {
  return (
    <div
      className={`rounded-xl border p-6 flex flex-col gap-4 ${
        accent
          ? 'border-violet-500/30 bg-gradient-to-br from-violet-500/10 to-indigo-500/5'
          : 'border-border bg-card'
      }`}
    >
      <div
        className={`w-10 h-10 rounded-lg flex items-center justify-center ${
          accent ? 'bg-violet-500/20' : 'bg-muted'
        }`}
      >
        <Icon className={`w-5 h-5 ${accent ? 'text-violet-500' : 'text-muted-foreground'}`} />
      </div>
      <div>
        <h3 className="font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground mt-1">{desc}</p>
      </div>
      <Button
        asChild
        size="sm"
        className={
          accent
            ? 'bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white border-0 self-start'
            : 'self-start'
        }
        variant={accent ? 'default' : 'outline'}
        id={`quick-action-${cta.toLowerCase().replace(/\s+/g, '-')}`}
      >
        <Link href={href}>
          {cta} <ArrowRight className="ml-1.5 w-3.5 h-3.5" />
        </Link>
      </Button>
    </div>
  )
}

function EmptyState({ isClient }: { isClient: boolean }) {
  return (
    <div className="rounded-xl border border-dashed border-border p-12 text-center">
      <Briefcase className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
      <p className="font-medium text-muted-foreground">No gigs yet</p>
      <p className="text-sm text-muted-foreground/70 mt-1">
        {isClient ? 'Post your first gig to get started.' : 'Check back soon for new opportunities.'}
      </p>
    </div>
  )
}
