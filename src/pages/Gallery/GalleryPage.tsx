import { useState } from 'react'
import { ChevronLeft, ChevronRight, Expand } from 'lucide-react'
import { SectionHeader } from '@/components/common/SectionHeader'
import { SEOHead } from '@/components/common/SEOHead'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { useLanguage } from '@/hooks/useLanguage'
import { cn } from '@/lib/utils'

const CATEGORIES = ['all', 'reception', 'rooms', 'equipment', 'care'] as const

export function GalleryPage() {
  const { t } = useLanguage()
  const [category, setCategory] = useState<string>('all')
  const [activeIdx, setActiveIdx] = useState<number | null>(null)

  const items =
    category === 'all'
      ? t.gallery.items
      : t.gallery.items.filter((i) => i.category === category)

  const activeItem = activeIdx !== null ? items[activeIdx] : null

  return (
    <>
      <SEOHead
        title={t.meta.gallery.title}
        description={t.meta.gallery.description}
        path="/gallery"
      />

      <section className="bg-white border-b border-slate-200/80 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            as="h1"
            eyebrow={t.gallery.eyebrow}
            title={t.gallery.title}
            subtitle={t.gallery.subtitle}
          />
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat)
                  setActiveIdx(null)
                }}
                className={cn(
                  'rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold transition cursor-pointer',
                  category === cat
                    ? 'bg-[#173B56] text-white'
                    : 'bg-[#F7FAFC] border border-slate-200 text-[#64748B] hover:border-[#28A9A1] hover:text-[#173B56]'
                )}
              >
                {t.gallery.categories[cat]}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item, idx) => (
              <figure
                key={item.id}
                className={cn(
                  'group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[var(--shadow-card)]',
                  idx === 0 && category === 'all' && 'md:col-span-2'
                )}
              >
                <button
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className="relative block w-full overflow-hidden aspect-[16/10] cursor-pointer"
                >
                  <img
                    src={item.src}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute bottom-3 end-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#173B56]/85 text-white opacity-90 sm:opacity-0 group-hover:opacity-100 transition">
                    <Expand className="h-4 w-4" aria-hidden="true" />
                  </span>
                </button>
                <figcaption className="p-4">
                  <div className="font-bold text-[#173B56] text-base">{item.title}</div>
                  <div className="text-sm text-[#64748B] mt-0.5">{item.caption}</div>
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-8 text-center text-xs text-[#64748B]">
            {t.common.illustrativeImageNote}
          </p>
        </div>
      </section>

      <Dialog
        open={activeIdx !== null}
        onOpenChange={(open) => {
          if (!open) setActiveIdx(null)
        }}
      >
        <DialogContent dark closeLabel={t.common.close} className="max-w-4xl">
          {activeItem && (
            <div className="flex flex-col gap-4">
              <div className="pe-12">
                <DialogTitle className="text-white">{activeItem.title}</DialogTitle>
                <DialogDescription className="text-slate-300 mt-0.5">
                  {activeItem.caption}
                </DialogDescription>
              </div>
              <img
                src={activeItem.src}
                alt={activeItem.title}
                className="w-full max-h-[68vh] object-contain rounded-xl bg-black/30"
              />
              {items.length > 1 && (
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIdx((prev) =>
                        prev === null ? null : (prev - 1 + items.length) % items.length
                      )
                    }
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 text-white hover:bg-white/15 cursor-pointer"
                    aria-label={t.common.back}
                  >
                    <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
                  </button>
                  <span className="text-xs font-semibold tabular-nums text-slate-300">
                    {(activeIdx ?? 0) + 1} / {items.length}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIdx((prev) => (prev === null ? null : (prev + 1) % items.length))
                    }
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 text-white hover:bg-white/15 cursor-pointer"
                    aria-label={t.common.next}
                  >
                    <ChevronRight className="h-4 w-4 rtl:rotate-180" />
                  </button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}

