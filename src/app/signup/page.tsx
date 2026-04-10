'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { signup } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2, Zap, AlertCircle, ArrowRight, CheckCircle } from 'lucide-react'
import { useState } from 'react'

const initialState = { error: undefined, success: undefined }

const perks = [
  'Free to sign up — no credit card needed',
  'Post gigs or apply within minutes',
  'Secure messaging & verified profiles',
  'Real experience, real income for students',
]

export default function SignupPage() {
  const [state, action, pending] = useActionState(signup, initialState)
  const [role, setRole] = useState<'student' | 'client'>('student')

  return (
    <div className="min-h-screen flex">
      {/* Brand panel */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-slate-950 via-violet-950 to-slate-950 flex-col items-center justify-center p-12 overflow-hidden">
        {/* Decorative background */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-violet-600/20 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-indigo-600/20 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-violet-500/5 rounded-full blur-3xl" />
        </div>

        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Crect width='40' height='40' fill='none' stroke='%23ffffff' stroke-width='0.5'/%3E%3C/svg%3E")`,
          }}
        />

        <div className="relative z-10 max-w-sm">
          {/* Logo */}
          <Link href="/" className="inline-flex items-center gap-2.5 mb-12">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="text-white font-bold text-2xl">
              Uni<span className="text-violet-400">Gigs</span>
            </span>
          </Link>

          <h1 className="text-3xl font-bold text-white mb-4 leading-tight">
            Join the student gig economy
          </h1>
          <p className="text-slate-400 leading-relaxed mb-10">
            Create your free account and start connecting with skilled students or find gigs that match your expertise.
          </p>

          <ul className="space-y-3.5">
            {perks.map((perk) => (
              <li key={perk} className="flex items-start gap-3">
                <div className="mt-0.5 w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
                  <CheckCircle className="w-3 h-3 text-emerald-400" />
                </div>
                <span className="text-slate-300 text-sm leading-snug">{perk}</span>
              </li>
            ))}
          </ul>

          {/* Testimonial */}
          <div className="mt-12 border border-white/10 rounded-2xl p-5 bg-white/5 backdrop-blur-sm">
            <p className="text-slate-300 text-sm italic leading-relaxed mb-3">
              "I landed my first freelance project within a week of signing up. UniGigs is exactly what the university ecosystem needed."
            </p>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold">
                A
              </div>
              <div>
                <p className="text-white text-xs font-medium">Arjun Mehta</p>
                <p className="text-slate-500 text-xs">CS Student, IIT Delhi</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 bg-background overflow-y-auto">
        {/* Mobile logo */}
        <Link href="/" className="lg:hidden inline-flex items-center gap-2 mb-10">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-lg">
            Uni<span className="text-violet-500">Gigs</span>
          </span>
        </Link>

        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h2 className="text-2xl font-bold tracking-tight">Create your account</h2>
            <p className="text-muted-foreground text-sm mt-1">
              Free forever. No credit card required.
            </p>
          </div>

          {/* Error alert */}
          {state?.error && (
            <div
              role="alert"
              className="mb-5 flex items-center gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              {state.error}
            </div>
          )}

          <form action={action} className="space-y-4" id="signup-form">
            {/* Role selector */}
            <div className="space-y-1.5">
              <Label>I am a…</Label>
              <div className="grid grid-cols-2 gap-2">
                {(['student', 'client'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`h-10 rounded-lg border text-sm font-medium capitalize transition-all ${
                      role === r
                        ? 'border-violet-500 bg-violet-500/10 text-violet-600 dark:text-violet-400'
                        : 'border-border bg-background text-muted-foreground hover:border-border/80 hover:bg-muted/50'
                    }`}
                    id={`role-${r}-btn`}
                  >
                    {r === 'student' ? '🎓 Student' : '💼 Client'}
                  </button>
                ))}
              </div>
              {/* Hidden input to submit role */}
              <input type="hidden" name="role" value={role} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="signup-name">Full name</Label>
              <Input
                id="signup-name"
                name="full_name"
                placeholder="Your full name"
                autoComplete="name"
                required
                className="h-11"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="signup-email">Email</Label>
              <Input
                id="signup-email"
                name="email"
                type="email"
                placeholder="you@university.edu"
                autoComplete="email"
                required
                className="h-11"
              />
            </div>

            {role === 'student' && (
              <div className="space-y-1.5">
                <Label htmlFor="signup-university">
                  University{' '}
                  <span className="text-muted-foreground font-normal">(optional)</span>
                </Label>
                <Input
                  id="signup-university"
                  name="university"
                  placeholder="e.g. IIT Bombay"
                  className="h-11"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="signup-password">Password</Label>
              <Input
                id="signup-password"
                name="password"
                type="password"
                placeholder="Min. 8 characters"
                autoComplete="new-password"
                required
                minLength={8}
                className="h-11"
              />
            </div>

            <Button
              type="submit"
              disabled={pending}
              className="w-full h-11 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white border-0 shadow-md shadow-violet-500/20 text-sm font-medium mt-2"
              id="signup-submit-btn"
            >
              {pending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating account…
                </>
              ) : (
                <>
                  Create free account
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>

            <p className="text-xs text-center text-muted-foreground pt-1">
              By signing up, you agree to our{' '}
              <span className="text-violet-500">Terms of Service</span> and{' '}
              <span className="text-violet-500">Privacy Policy</span>.
            </p>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link
              href="/login"
              className="text-violet-500 hover:text-violet-400 font-medium transition-colors"
              id="signup-to-login-link"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
