import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-primary/10 text-primary ring-primary/20',
        open: 'bg-emerald-500/10 text-emerald-600 ring-emerald-500/20 dark:text-emerald-400',
        in_progress: 'bg-blue-500/10 text-blue-600 ring-blue-500/20 dark:text-blue-400',
        completed: 'bg-purple-500/10 text-purple-600 ring-purple-500/20 dark:text-purple-400',
        cancelled: 'bg-red-500/10 text-red-600 ring-red-500/20 dark:text-red-400',
        pending: 'bg-amber-500/10 text-amber-600 ring-amber-500/20 dark:text-amber-400',
        accepted: 'bg-emerald-500/10 text-emerald-600 ring-emerald-500/20 dark:text-emerald-400',
        rejected: 'bg-red-500/10 text-red-600 ring-red-500/20 dark:text-red-400',
        secondary: 'bg-secondary text-secondary-foreground ring-border',
        outline: 'bg-transparent text-foreground ring-border',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}

export type BadgeVariant = VariantProps<typeof badgeVariants>['variant']
