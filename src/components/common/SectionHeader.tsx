import { cn } from '@/lib/utils'

interface SectionHeaderProps {
  eyebrow?: string
  title: string
  subtitle?: string
  align?: 'center' | 'start'
  as?: 'h1' | 'h2'
  className?: string
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  as = 'h2',
  className,
}: SectionHeaderProps) {
  const Heading = as
  return (
    <div
      className={cn(
        'flex flex-col gap-3',
        align === 'center' ? 'items-center text-center mx-auto max-w-3xl' : 'items-start text-start max-w-2xl',
        className
      )}
    >
      {eyebrow && (
        <span className="inline-flex items-center gap-2 rounded-full bg-[#E9F6F5] border border-[#28A9A1]/25 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#1D7A74]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#28A9A1]" aria-hidden="true" />
          {eyebrow}
        </span>
      )}
      <Heading
        className={cn(
          as === 'h1'
            ? 'text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.12] text-[#173B56]'
            : 'text-2xl sm:text-3xl lg:text-[38px] font-extrabold tracking-tight leading-[1.16] text-[#173B56]'
        )}
      >
        {title}
      </Heading>
      {subtitle && (
        <p className="text-base sm:text-lg leading-relaxed text-[#64748B] max-w-2xl">{subtitle}</p>
      )}
    </div>
  )
}

