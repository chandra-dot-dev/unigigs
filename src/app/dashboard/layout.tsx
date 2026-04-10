import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getProfile } from '@/app/actions/auth'
import { ThemeToggle } from '@/components/theme-toggle'
import { UserAvatar } from '@/components/user-avatar'
import { SidebarLink } from '@/components/sidebar-link'
import { MobileNav } from '@/components/mobile-nav'
import { logout } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'
import { Zap, LogOut, PlusCircle } from 'lucide-react'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const profile = await getProfile()
  if (!profile) redirect('/login')

  const isClient = profile.role === 'client'

  const navItems = [
    { href: '/dashboard', label: 'Overview', icon: 'LayoutDashboard', exact: true },
    { href: '/dashboard/gigs', label: isClient ? 'My Gigs' : 'Browse Gigs', icon: 'Briefcase' },
    ...(isClient
      ? [{ href: '/dashboard/gigs/new', label: 'Post a Gig', icon: 'PlusCircle', exact: true }]
      : [{ href: '/dashboard/applications', label: 'My Applications', icon: 'FileText' }]),
    { href: '/dashboard/messages', label: 'Messages', icon: 'MessageSquare' },
    { href: '/dashboard/wallet', label: 'Wallet', icon: 'Wallet' },
    { href: '/dashboard/profile', label: 'Profile', icon: 'User' },
  ]

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar */}
      <aside className="hidden md:flex w-60 flex-col border-r border-border bg-sidebar shrink-0">
        {/* Logo */}
        <div className="flex h-16 items-center gap-2 px-5 border-b border-sidebar-border">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-md shadow-violet-500/20">
              <Zap className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-sidebar-foreground">
              Uni<span className="text-violet-500">Gigs</span>
            </span>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
          {navItems.map((item) => (
            <SidebarLink key={item.href} {...item} />
          ))}
        </nav>

        {/* User section */}
        <div className="border-t border-sidebar-border p-3">
          <div className="flex items-center gap-3 rounded-lg px-3 py-2 mb-2">
            <UserAvatar profile={{ fullName: profile.fullName, avatarUrl: profile.avatarUrl }} size="sm" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-sidebar-foreground truncate">
                {profile.fullName}
              </p>
              <p className="text-xs text-muted-foreground capitalize">{profile.role}</p>
            </div>
          </div>
          <form action={logout}>
            <button
              type="submit"
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
              id="sidebar-logout-btn"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
          </form>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar (mobile + theme toggle) */}
        <header className="h-16 border-b border-border flex items-center justify-between px-4 md:px-6 shrink-0 bg-background">
          {/* Mobile: hamburger + logo */}
          <div className="md:hidden flex items-center gap-3">
            <MobileNav profile={{ id: profile.id, fullName: profile.fullName, role: profile.role as 'student' | 'client', avatarUrl: profile.avatarUrl ?? null }} />
            <Link href="/dashboard" className="flex items-center gap-2 font-bold">
              <div className="w-6 h-6 rounded bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                <Zap className="w-3 h-3 text-white" />
              </div>
              Uni<span className="text-violet-500">Gigs</span>
            </Link>
          </div>
          <div className="hidden md:block" />

          <div className="flex items-center gap-3">
            <ThemeToggle />
            {isClient && (
              <Button
                size="sm"
                asChild
                className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white border-0 shadow-sm shadow-violet-500/20"
                id="header-post-gig-btn"
              >
                <Link href="/dashboard/gigs/new">
                  <PlusCircle className="w-3.5 h-3.5" />
                  Post a Gig
                </Link>
              </Button>
            )}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-6xl mx-auto px-4 md:px-6 py-8">{children}</div>
        </main>
      </div>
    </div>
  )
}
