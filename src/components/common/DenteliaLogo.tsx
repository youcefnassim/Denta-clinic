import { cn } from '@/lib/utils'

interface DenteliaLogoProps {
  variant?: 'dark' | 'light'
  subtitle?: string
  className?: string
}

export function DenteliaLogo({ variant = 'dark', subtitle, className }: DenteliaLogoProps) {
  const isLight = variant === 'light'
  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <svg
        className="h-9 w-9 shrink-0"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="18" fill={isLight ? '#28A9A1' : '#173B56'} />
        <path
          d="M20 18H31C40.2 18 46 23.8 46 32C46 40.2 40.2 46 31 46H20V18Z"
          stroke="#FFFFFF"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path
          d="M27 33.5C30.2 37.5 36.3 37.5 39.5 32.5"
          stroke={isLight ? '#173B56' : '#28A9A1'}
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'text-lg font-extrabold tracking-tight font-[var(--font-heading)]',
            isLight ? 'text-white' : 'text-[#173B56]'
          )}
        >
          Dentelia
        </span>
        <span
          className={cn(
            'text-[10px] font-semibold tracking-wider uppercase mt-0.5',
            isLight ? 'text-[#A6E6E2]' : 'text-[#28A9A1]'
          )}
        >
          {subtitle ?? 'Dental Center'}
        </span>
      </span>
    </span>
  )
}

