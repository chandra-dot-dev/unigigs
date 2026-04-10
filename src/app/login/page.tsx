'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { login } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2, Zap, AlertCircle, ArrowRight, Code, Palette, PenTool } from 'lucide-react'

const initialState = { error: undefined, success: undefined }

export default function LoginPage() {
  const [state, action, pending] = useActionState(login, initialState)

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

        <div className="relative z-10 max-w-sm text-center">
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
            Where student talent meets real opportunity
          </h1>
          <p className="text-slate-400 leading-relaxed mb-12">
            Thousands of students and clients are already collaborating on UniGigs. Join the platform built for university talent.
          </p>

          {/* Category pills */}
          <div className="flex flex-wrap justify-center gap-2">
            {[
              { icon: Code, label: 'Web Dev', color: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
              { icon: Palette, label: 'Design', color: 'bg-pink-500/20 text-pink-300 border-pink-500/30' },
              { icon: PenTool, label: 'Writing', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
            ].map(({ icon: Icon, label, color }) => (
              <span
                key={label}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${color}`}
              >
                <Icon className="w-3 h-3" />
                {label}
              </span>
            ))}
          </div>

          {/* Social proof numbers */}
          <div className="mt-12 grid grid-cols-3 gap-4 border border-white/10 rounded-2xl p-5 bg-white/5 backdrop-blur-sm">
            <div className="text-center">
              <div className="text-2xl font-bold text-white">2.4K+</div>
              <div className="text-xs text-slate-400 mt-0.5">Students</div>
            </div>
            <div className="text-center border-x border-white/10">
              <div className="text-2xl font-bold text-white">850+</div>
              <div className="text-xs text-slate-400 mt-0.5">Gigs done</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-white">4.9★</div>
              <div className="text-xs text-slate-400 mt-0.5">Avg rating</div>
            </div>
          </div>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 bg-background">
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
            <h2 className="text-2xl font-bold tracking-tight">Welcome back</h2>
            <p className="text-muted-foreground text-sm mt-1">
              Enter your credentials to access your account.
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

          <form action={action} className="space-y-5" id="login-form">
            <div className="space-y-1.5">
              <Label htmlFor="login-email">Email</Label>
              <Input
                id="login-email"
                name="email"
                type="email"
                placeholder="you@university.edu"
                autoComplete="email"
                required
                className="h-11"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="login-password">Password</Label>
                <Link
                  href="/forgot-password"
                  className="text-xs text-violet-500 hover:text-violet-400 transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <Input
                id="login-password"
                name="password"
                type="password"
                placeholder="••••••••"
                autoComplete="current-password"
                required
                className="h-11"
              />
            </div>

            <Button
              type="submit"
              disabled={pending}
              className="w-full h-11 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white border-0 shadow-md shadow-violet-500/20 text-sm font-medium"
              id="login-submit-btn"
            >
              {pending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in…
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{' '}
            <Link
              href="/signup"
              className="text-violet-500 hover:text-violet-400 font-medium transition-colors"
              id="login-to-signup-link"
            >
              Create one free
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
