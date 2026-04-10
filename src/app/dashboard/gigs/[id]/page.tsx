import { getProfile } from '@/app/actions/auth'
import { getGigById } from '@/app/actions/gigs'
import { getGigApplications } from '@/app/actions/applications'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'

import { Badge } from '@/components/ui/badge'
import { UserAvatar } from '@/components/user-avatar'
import { ApplyForm } from './apply-form'
import { ApplicationReviewPanel } from './application-review-panel'
import {
  ArrowLeft,
  Clock,
  DollarSign,
  Building2,
  Tag,
  Calendar,
  Users,
} from 'lucide-react'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const gig = await getGigById(id)
  return { title: gig ? `${gig.title} — UniGigs` : 'Gig — UniGigs' }
}

const categoryLabels: Record<string, string> = {
  web_dev: 'Web Development',
  design: 'Design',
  writing: 'Writing & Content',
  video: 'Video & Animation',
  marketing: 'Marketing',
  data: 'Data & Analytics',
  tutoring: 'Tutoring',
  other: 'Other',
}

function formatDeadline(dateStr: string | null) {
  if (!dateStr) return null
  const date = new Date(dateStr)
  const now = new Date()
  const diffDays = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  if (diffDays < 0) return 'Deadline passed'
  if (diffDays === 0) return 'Due today'
  if (diffDays === 1) return '1 day left'
  return `${diffDays} days left`
}

export default async function GigDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const [profile, gig] = await Promise.all([getProfile(), getGigById(id)])

  if (!profile) redirect('/login')
  if (!gig) notFound()

  const isClient = profile.role === 'client'
  const isOwner = isClient && gig.clientId === profile.id
  const deadlineText = formatDeadline(gig.deadline)

  // Fetch applications only if owner (client) or for the apply section
  const applications = isOwner ? await getGigApplications(id) : []

  const statusStyles: Record<string, string> = {
    open: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
    in_progress: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
    completed: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
    cancelled: 'bg-muted text-muted-foreground border-border',
  }

  return (
    <div className="max-w-4xl space-y-6">
      {/* Back */}
      <Link
        href="/dashboard/gigs"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        id="gig-detail-back-link"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to gigs
      </Link>

      {/* Card */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        {/* Header bar */}
        <div className="border-b border-border px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-xl font-bold tracking-tight leading-snug">{gig.title}</h1>
              <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-muted-foreground">
                {gig.client && (
                  <span className="flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5" />
                    {gig.client.full_name ?? gig.client.id}
                    {gig.client.university && ` · ${gig.client.university}`}
                  </span>
                )}
                <span className="flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" />
                  {categoryLabels[gig.category] ?? gig.category}
                </span>
              </div>
            </div>
            <span
              className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold border ${statusStyles[gig.status] ?? ''}`}
            >
              {gig.status.replace('_', ' ')}
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 grid lg:grid-cols-3 gap-6">
          {/* Main */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-3">
                Description
              </h2>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{gig.description}</p>
            </div>

            {gig.skillsRequired && gig.skillsRequired.length > 0 && (
              <div>
                <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-3">
                  Skills Required
                </h2>
                <div className="flex flex-wrap gap-2">
                  {(gig.skillsRequired as string[]).map((skill: string) => (
                    <Badge key={skill} variant="secondary" className="text-xs px-3 py-1">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Apply form for students (open gigs only) */}
            {!isClient && gig.status === 'open' && (
              <div className="border-t border-border pt-6">
                <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-4">
                  Apply for this Gig
                </h2>
                <ApplyForm gigId={gig.id} />
              </div>
            )}

            {!isClient && gig.status !== 'open' && (
              <div className="border-t border-border pt-6">
                <p className="text-sm text-muted-foreground italic">
                  This gig is no longer accepting applications.
                </p>
              </div>
            )}
          </div>

          {/* Sidebar meta */}
          <div className="space-y-4">
            <MetaCard
              label="Budget"
              icon={DollarSign}
              value={`₹${gig.budget.toLocaleString()}`}
              accent
            />
            {deadlineText && (
              <MetaCard label="Deadline" icon={Clock} value={deadlineText} />
            )}
            <MetaCard
              label="Posted"
              icon={Calendar}
              value={new Date(gig.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            />

            {/* Client card */}
            {gig.client && (
              <div className="rounded-xl border border-border p-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
                  Posted by
                </p>
                <div className="flex items-center gap-3">
                  <UserAvatar profile={{fullName: gig.client.full_name ?? '', avatarUrl: gig.client.avatar_url ?? null}} size="sm" />
                  <div>
                    <p className="text-sm font-medium">{gig.client.full_name ?? gig.client.id}</p>
                    {gig.client.university && (
                      <p className="text-xs text-muted-foreground">{gig.client.university}</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Owner actions */}
            {isOwner && (
              <div className="rounded-xl border border-border p-4 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
                  Manage
                </p>
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Users className="w-3.5 h-3.5" />
                  {applications.length} application{applications.length !== 1 ? 's' : ''}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Applications panel for gig owner */}
      {isOwner && applications.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold tracking-tight mb-4">
            Applications ({applications.length})
          </h2>
          <ApplicationReviewPanel applications={applications as any} gigId={id} />
        </div>
      )}
    </div>
  )
}

function MetaCard({
  label,
  icon: Icon,
  value,
  accent,
}: {
  label: string
  icon: React.ElementType
  value: string
  accent?: boolean
}) {
  return (
    <div
      className={`rounded-xl border p-4 ${
        accent ? 'border-emerald-500/20 bg-emerald-500/5' : 'border-border'
      }`}
    >
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">
        <Icon className="w-3.5 h-3.5" />
        {label}
      </div>
      <p className={`text-lg font-bold ${accent ? 'text-emerald-600' : ''}`}>{value}</p>
    </div>
  )
}
