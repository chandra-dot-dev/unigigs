import { cn } from '@/lib/utils'

interface UserAvatarProps {
  profile: { fullName?: string | null; avatarUrl?: string | null } | null
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizeClasses = {
  sm: 'w-7 h-7 text-xs',
  md: 'w-9 h-9 text-sm',
  lg: 'w-12 h-12 text-base',
}

export function UserAvatar({ profile, size = 'md', className }: UserAvatarProps) {
  const initials = profile?.fullName
    ? profile.fullName
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : '?'

  if (profile?.avatarUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={profile.avatarUrl}
        alt={profile.fullName ?? 'User'}
        className={cn(
          'rounded-full object-cover ring-2 ring-border',
          sizeClasses[size],
          className
        )}
      />
    )
  }

  return (
    <div
      className={cn(
        'rounded-full flex items-center justify-center font-semibold bg-gradient-to-br from-violet-500 to-indigo-600 text-white ring-2 ring-border select-none',
        sizeClasses[size],
        className
      )}
      aria-label={profile?.fullName ?? 'User avatar'}
    >
      {initials}
    </div>
  )
}
