import * as React from 'react'
import { cn } from '@/lib/utils'

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(
        'flex h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#263746] transition-colors placeholder:text-slate-400 hover:border-slate-400 focus-visible:border-[#28A9A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#28A9A1]/20 disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-rose-500',
        className
      )}
      {...props}
    />
  )
)
Input.displayName = 'Input'

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      'flex min-h-[110px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#263746] transition-colors placeholder:text-slate-400 hover:border-slate-400 focus-visible:border-[#28A9A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#28A9A1]/20 disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-rose-500',
      className
    )}
    {...props}
  />
))
Textarea.displayName = 'Textarea'

export const Label = React.forwardRef<HTMLLabelElement, React.LabelHTMLAttributes<HTMLLabelElement>>(
  ({ className, ...props }, ref) => (
    <label
      ref={ref}
      className={cn('text-sm font-semibold text-[#173B56] leading-none', className)}
      {...props}
    />
  )
)
Label.displayName = 'Label'

export const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'rounded-2xl border border-slate-200/80 bg-white text-[#263746] shadow-[var(--shadow-card)]',
        className
      )}
      {...props}
    />
  )
)
Card.displayName = 'Card'

