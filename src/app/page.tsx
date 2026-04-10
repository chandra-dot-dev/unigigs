import Link from 'next/link'
import { Navbar } from '@/components/navbar'
import { Button } from '@/components/ui/button'
import {
  Zap,
  Shield,
  TrendingUp,
  Search,
  FileText,
  CheckCircle,
  Star,
  ArrowRight,
  Code,
  Palette,
  PenTool,
  Video,
  BarChart,
  BookOpen,
} from 'lucide-react'

const features = [
  {
    icon: Zap,
    title: 'Instant Matching',
    description:
      'Post a gig and receive applications from skilled students within hours. Smart filtering saves your time.',
    color: 'text-amber-500',
    bg: 'bg-amber-500/10',
  },
  {
    icon: Shield,
    title: 'Secure & Trusted',
    description:
      'All students are university-verified. Profiles, reviews, and skills are fully transparent.',
    color: 'text-emerald-500',
    bg: 'bg-emerald-500/10',
  },
  {
    icon: TrendingUp,
    title: 'Build Your Portfolio',
    description:
      'Students earn real-world experience and income. Every completed gig builds your professional profile.',
    color: 'text-violet-500',
    bg: 'bg-violet-500/10',
  },
]

const categories = [
  { icon: Code, label: 'Web Dev', color: 'text-blue-500', bg: 'bg-blue-500/10' },
  { icon: Palette, label: 'Design', color: 'text-pink-500', bg: 'bg-pink-500/10' },
  { icon: PenTool, label: 'Writing', color: 'text-amber-500', bg: 'bg-amber-500/10' },
  { icon: Video, label: 'Video', color: 'text-red-500', bg: 'bg-red-500/10' },
  { icon: BarChart, label: 'Marketing', color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
  { icon: BookOpen, label: 'Tutoring', color: 'text-violet-500', bg: 'bg-violet-500/10' },
]

const steps = [
  {
    step: '01',
    title: 'Post or Browse',
    description: 'Clients post gig requirements. Students browse open opportunities that match their skills.',
    icon: Search,
  },
  {
    step: '02',
    title: 'Apply & Connect',
    description: 'Students submit focused applications. Clients review profiles and pick the best fit.',
    icon: FileText,
  },
  {
    step: '03',
    title: 'Deliver & Review',
    description: 'Work gets done, payment happens, and both sides leave verified reviews.',
    icon: CheckCircle,
  },
]

const stats = [
  { value: '2,400+', label: 'Active Students' },
  { value: '850+', label: 'Gigs Completed' },
  { value: '₹24L+', label: 'Earned by Students' },
  { value: '4.9', label: 'Avg Rating', icon: Star },
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 pb-24 overflow-hidden">
        {/* Background gradient blobs */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-gradient-to-b from-violet-500/10 to-transparent rounded-full blur-3xl" />
          <div className="absolute top-20 left-1/4 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl" />
          <div className="absolute top-20 right-1/4 w-64 h-64 bg-violet-500/5 rounded-full blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 text-sm text-violet-500 mb-8 font-medium">
            <Zap className="w-3.5 h-3.5" />
            The student gig economy starts here
          </div>

          <h1 className="mx-auto max-w-3xl text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-tight mb-6">
            Hire student talent.{' '}
            <span className="bg-gradient-to-r from-violet-500 to-indigo-500 bg-clip-text text-transparent">
              Build your career.
            </span>
          </h1>

          <p className="mx-auto max-w-2xl text-lg sm:text-xl text-muted-foreground mb-10 leading-relaxed">
            UniGigs connects clients with skilled university students for micro-gigs —
            web development, design, writing, marketing, and more. Affordable for clients.
            Real experience for students.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              size="lg"
              asChild
              className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white border-0 shadow-lg shadow-violet-500/25 px-8 h-12 text-base"
              id="hero-client-cta"
            >
              <Link href="/signup">
                Post a Gig <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              asChild
              className="border-border hover:bg-accent px-8 h-12 text-base"
              id="hero-student-cta"
            >
              <Link href="/signup">Find Gigs as a Student</Link>
            </Button>
          </div>

          {/* Stats */}
          <div className="mt-20 grid grid-cols-2 lg:grid-cols-4 gap-6 max-w-3xl mx-auto">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl font-bold text-foreground flex items-center justify-center gap-1">
                  {stat.value}
                  {stat.icon && <Star className="w-5 h-5 text-amber-400 fill-amber-400" />}
                </div>
                <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 border-y border-border/50 bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm font-medium text-muted-foreground uppercase tracking-widest mb-8">
            Gig Categories
          </p>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <div
                key={cat.label}
                className="flex flex-col items-center gap-2 p-4 rounded-xl border border-border hover:border-border/80 bg-card hover:bg-card/80 transition-all cursor-pointer group"
              >
                <div className={`w-10 h-10 rounded-lg ${cat.bg} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  <cat.icon className={`w-5 h-5 ${cat.color}`} />
                </div>
                <span className="text-xs font-medium text-muted-foreground">{cat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
              Built for the real work
            </h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              UniGigs is designed around the workflow that actually matters —
              finding trust, saving time, and delivering results.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-6">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-border bg-card p-8 hover:border-border/80 hover:shadow-lg transition-all duration-300 group"
              >
                <div className={`w-12 h-12 rounded-xl ${feature.bg} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform`}>
                  <feature.icon className={`w-6 h-6 ${feature.color}`} />
                </div>
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-24 bg-muted/30 border-y border-border/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
              How it works
            </h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              From sign-up to completed gig in three simple steps.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-8">
            {steps.map((step, i) => (
              <div key={step.step} className="relative text-center">
                {i < steps.length - 1 && (
                  <div className="hidden sm:block absolute top-8 left-1/2 w-full h-px bg-gradient-to-r from-border to-transparent" />
                )}
                <div className="relative inline-flex w-16 h-16 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 items-center justify-center mb-5 shadow-lg shadow-violet-500/20">
                  <step.icon className="w-7 h-7 text-white" />
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-background border-2 border-violet-500 text-[10px] font-bold text-violet-500 flex items-center justify-center">
                    {i + 1}
                  </span>
                </div>
                <h3 className="font-semibold text-lg mb-2">{step.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed max-w-xs mx-auto">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <div className="rounded-3xl bg-gradient-to-br from-violet-600/20 via-indigo-600/10 to-background border border-violet-500/20 p-12 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-transparent pointer-events-none" />
            <div className="relative">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
                Ready to get started?
              </h2>
              <p className="text-muted-foreground text-lg mb-8 max-w-xl mx-auto">
                Join thousands of students and clients already on UniGigs.
                Create your free account in 60 seconds.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button
                  size="lg"
                  asChild
                  className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white border-0 shadow-lg shadow-violet-500/25 px-10 h-12 text-base"
                  id="cta-signup-btn"
                >
                  <Link href="/signup">
                    Create Free Account <ArrowRight className="ml-2 w-4 h-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="ghost" asChild className="h-12 px-8" id="cta-login-btn">
                  <Link href="/login">Already have an account? Log in</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <Link href="/" className="flex items-center gap-2 font-bold text-lg">
              <div className="w-6 h-6 rounded bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                <Zap className="w-3 h-3 text-white" />
              </div>
              Uni<span className="text-violet-500">Gigs</span>
            </Link>
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} UniGigs. Empowering student talent.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
