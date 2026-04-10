'use client'

import { useActionState } from 'react'
import { createGig } from '@/app/actions/gigs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Loader2, ArrowLeft, CheckCircle } from 'lucide-react'
import Link from 'next/link'

const initialState = { error: undefined, success: undefined }

const categories = [
  { value: 'web_dev', label: 'Web Development' },
  { value: 'design', label: 'Design' },
  { value: 'writing', label: 'Writing & Content' },
  { value: 'video', label: 'Video & Animation' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'data', label: 'Data & Analytics' },
  { value: 'tutoring', label: 'Tutoring' },
  { value: 'other', label: 'Other' },
]

export default function NewGigPage() {
  const [state, action, pending] = useActionState(createGig, initialState)

  return (
    <div className="max-w-2xl">
      {/* Back */}
      <Link
        href="/dashboard/gigs"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
        id="new-gig-back-link"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to gigs
      </Link>

      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Post a new gig</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Fill in the details below to attract the right student talent.
        </p>
      </div>

      {/* Success */}
      {state?.success && (
        <div
          role="status"
          className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600"
        >
          <CheckCircle className="w-4 h-4 shrink-0" />
          {state.success}
          <Link
            href="/dashboard/gigs"
            className="ml-auto text-emerald-600 font-medium hover:underline"
          >
            View gigs →
          </Link>
        </div>
      )}

      {/* Error */}
      {state?.error && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {state.error}
        </div>
      )}

      <form action={action} className="space-y-6" id="new-gig-form">
        {/* Title */}
        <div className="space-y-1.5">
          <Label htmlFor="gig-title">
            Gig title <span className="text-destructive">*</span>
          </Label>
          <Input
            id="gig-title"
            name="title"
            placeholder="e.g. Build a landing page in React"
            required
            maxLength={120}
          />
          <p className="text-xs text-muted-foreground">
            Be specific — clear titles attract more applications.
          </p>
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <Label htmlFor="gig-description">
            Description <span className="text-destructive">*</span>
          </Label>
          <Textarea
            id="gig-description"
            name="description"
            placeholder="Describe the work, expected deliverables, and any constraints..."
            rows={5}
            required
          />
        </div>

        {/* Category + Budget */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="gig-category">
              Category <span className="text-destructive">*</span>
            </Label>
            <select
              id="gig-category"
              name="category"
              required
              defaultValue=""
              className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
            >
              <option value="" disabled>
                Select a category
              </option>
              {categories.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="gig-budget">
              Budget (₹) <span className="text-destructive">*</span>
            </Label>
            <Input
              id="gig-budget"
              name="budget"
              type="number"
              min={100}
              step={50}
              placeholder="e.g. 2500"
              required
            />
          </div>
        </div>

        {/* Skills + Deadline */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="gig-skills">
              Required skills{' '}
              <span className="text-muted-foreground font-normal">(optional)</span>
            </Label>
            <Input
              id="gig-skills"
              name="skills"
              placeholder="React, Figma, Python (comma-separated)"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="gig-deadline">
              Deadline <span className="text-muted-foreground font-normal">(optional)</span>
            </Label>
            <Input id="gig-deadline" name="deadline" type="date" />
          </div>
        </div>

        {/* Submit */}
        <div className="flex items-center gap-3 pt-2">
          <Button
            type="submit"
            disabled={pending}
            className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white border-0 shadow-sm shadow-violet-500/20 px-8"
            id="new-gig-submit-btn"
          >
            {pending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Posting…
              </>
            ) : (
              'Post Gig'
            )}
          </Button>
          <Button variant="ghost" asChild id="new-gig-cancel-btn">
            <Link href="/dashboard/gigs">Cancel</Link>
          </Button>
        </div>
      </form>
    </div>
  )
}
