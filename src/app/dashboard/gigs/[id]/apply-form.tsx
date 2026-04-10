'use client'

import { useActionState } from 'react'
import { applyToGig } from '@/app/actions/applications'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Loader2, CheckCircle } from 'lucide-react'

const initialState = { error: undefined, success: undefined }

export function ApplyForm({ gigId }: { gigId: string }) {
  const [state, action, pending] = useActionState(applyToGig, initialState)

  if (state?.success) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-4 text-sm text-emerald-600">
        <CheckCircle className="w-4 h-4 shrink-0" />
        <p>{state.success} We&apos;ll notify you when the client responds.</p>
      </div>
    )
  }

  return (
    <form action={action} className="space-y-4" id={`apply-form-${gigId}`}>
      <input type="hidden" name="gig_id" value={gigId} />

      {state?.error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {state.error}
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor={`cover-letter-${gigId}`}
          className="text-sm font-medium leading-none"
        >
          Cover Letter <span className="text-destructive">*</span>
        </label>
        <Textarea
          id={`cover-letter-${gigId}`}
          name="cover_letter"
          rows={5}
          placeholder="Introduce yourself, explain why you're a great fit, and describe how you'd approach this gig..."
          required
          minLength={50}
        />
        <p className="text-xs text-muted-foreground">Minimum 50 characters.</p>
      </div>

      <Button
        type="submit"
        disabled={pending}
        className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white border-0 shadow-sm shadow-violet-500/20"
        id={`apply-submit-${gigId}`}
      >
        {pending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Submitting…
          </>
        ) : (
          'Submit Application'
        )}
      </Button>
    </form>
  )
}
