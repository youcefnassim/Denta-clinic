import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tracking-tight',
  {
    variants: {
      variant: {
        default: 'bg-[#E9F6F5] text-[#1D7A74] border border-[#28A9A1]/25',
        navy: 'bg-[#173B56]/10 text-[#173B56] border border-[#173B56]/15',
        solidNavy: 'bg-[#173B56] text-white',
        muted: 'bg-slate-100 text-[#64748B] border border-slate-200',
        amber: 'bg-amber-50 text-amber-800 border border-amber-200',
        emerald: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
        rose: 'bg-rose-50 text-rose-700 border border-rose-200',
        sky: 'bg-sky-50 text-sky-800 border border-sky-200',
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

