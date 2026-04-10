'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  Briefcase,
  FileText,
  MessageSquare,
  User,
  Wallet,
  PlusCircle,
  type LucideIcon,
} from 'lucide-react'

// Icon map — keeps all component references inside the client boundary
const iconMap: Record<string, LucideIcon> = {
  LayoutDashboard,
  Briefcase,
  FileText,
  MessageSquare,
  User,
  Wallet,
  PlusCircle,
}

interface SidebarLinkProps {
  href: string
  label: string
  icon: string   // icon name (key of iconMap) — safe to serialize
  exact?: boolean
}

export function SidebarLink({ href, label, icon, exact }: SidebarLinkProps) {
  const pathname = usePathname()
  const isActive = exact ? pathname === href : pathname === href || pathname.startsWith(href + '/')
  const Icon = iconMap[icon] ?? LayoutDashboard

  return (
    <Link
      href={href}
      id={`sidebar-${label.toLowerCase().replace(/\s+/g, '-')}`}
      className={cn(
        'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-150 group',
        isActive
          ? 'bg-violet-500/15 text-violet-500 font-medium'
          : 'text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent'
      )}
    >
      <Icon
        className={cn(
          'w-4 h-4 shrink-0 transition-colors',
          isActive ? 'text-violet-500' : 'group-hover:text-violet-500'
        )}
      />
      {label}
    </Link>
  )
}
