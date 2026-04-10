'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Menu,
  X,
  Zap,
  LayoutDashboard,
  Briefcase,
  FileText,
  MessageSquare,
  User,
  Wallet,
  PlusCircle,
  LogOut,
} from 'lucide-react'
import { logout } from '@/app/actions/auth'
import { UserAvatar } from '@/components/user-avatar'

interface MobileNavProps {
  profile: {
    id: string
    fullName: string
    role: 'student' | 'client'
    avatarUrl: string | null
  }
}

export function MobileNav({ profile }: MobileNavProps) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const isClient = profile.role === 'client'

  const navItems = [
    { href: '/dashboard', label: 'Overview', icon: LayoutDashboard, exact: true },
    { href: '/dashboard/gigs', label: isClient ? 'My Gigs' : 'Browse Gigs', icon: Briefcase },
    ...(isClient
      ? [{ href: '/dashboard/gigs/new', label: 'Post a Gig', icon: PlusCircle, exact: true }]
      : [{ href: '/dashboard/applications', label: 'My Applications', icon: FileText }]),
    { href: '/dashboard/messages', label: 'Messages', icon: MessageSquare },
    { href: '/dashboard/wallet', label: 'Wallet', icon: Wallet },
    { href: '/dashboard/profile', label: 'Profile', icon: User },
  ]

  function isActive(item: { href: string; exact?: boolean }) {
    return item.exact ? pathname === item.href : pathname.startsWith(item.href)
  }

  return (
    <>
      {/* Hamburger button */}
      <button
        onClick={() => setOpen(true)}
        className="md:hidden flex items-center justify-center w-9 h-9 rounded-lg hover:bg-muted/60 transition-colors"
        aria-label="Open navigation"
        id="mobile-nav-open-btn"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-sidebar border-r border-sidebar-border flex flex-col transition-transform duration-300 ease-in-out md:hidden ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between h-16 px-5 border-b border-sidebar-border">
          <Link
            href="/"
            className="flex items-center gap-2 font-bold text-lg"
            onClick={() => setOpen(false)}
          >
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-md shadow-violet-500/20">
              <Zap className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-sidebar-foreground">
              Uni<span className="text-violet-500">Gigs</span>
            </span>
          </Link>
          <button
            onClick={() => setOpen(false)}
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-sidebar-accent transition-colors"
            aria-label="Close navigation"
            id="mobile-nav-close-btn"
          >
            <X className="w-4 h-4 text-sidebar-foreground" />
          </button>
        </div>

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
          {navItems.map((item) => {
            const active = isActive(item)
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? 'bg-violet-500/10 text-violet-600 dark:text-violet-400'
                    : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground'
                }`}
                id={`mobile-nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <item.icon className={`w-4 h-4 shrink-0 ${active ? 'text-violet-500' : ''}`} />
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* User section */}
        <div className="border-t border-sidebar-border p-3">
          <div className="flex items-center gap-3 rounded-lg px-3 py-2 mb-2">
            <UserAvatar
              profile={{ fullName: profile.fullName, avatarUrl: profile.avatarUrl }}
              size="sm"
            />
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
              id="mobile-nav-logout-btn"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
          </form>
        </div>
      </aside>
    </>
  )
}
