'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

import { WorkCard, workCardLayout } from '@/components/site/work-card'
import { Button } from '@/components/ui/button'
import type { ProjectContent } from '@/content/types'
import { cn } from '@/lib/utils'

const railPadding =
  'max(var(--space-section), calc((100vw - 1320px) / 2 + var(--space-section)))'

export function WorkRail({ items, label }: { items: ProjectContent[]; label?: string }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const [mediaMin, setMediaMin] = useState(0)

  // One shared media height: the tallest diagram, or the BioBuild frame at this width.
  useLayoutEffect(() => {
    const track = trackRef.current
    if (!track) return
    const measure = () => {
      const contents = track.querySelectorAll<HTMLElement>('[data-rail-media-content]')
      let max = 0
      contents.forEach((content) => {
        if (content.offsetHeight > max) max = content.offsetHeight
      })
      setMediaMin((prev) => (prev === max ? prev : max))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(track)
    Array.from(track.children).forEach((child) => observer.observe(child))
    return () => observer.disconnect()
  }, [items])

  const updateActive = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    const children = Array.from(track.children) as HTMLElement[]
    if (!children.length) return
    const pad = Number.parseFloat(getComputedStyle(track).paddingInlineStart || '0') || 0
    let nearest = 0
    let best = Infinity
    children.forEach((child, index) => {
      const distance = Math.abs(child.offsetLeft - pad - track.scrollLeft)
      if (distance < best) {
        best = distance
        nearest = index
      }
    })
    if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) nearest = children.length - 1
    setActive(nearest)
  }, [])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    track.addEventListener('scroll', updateActive, { passive: true })
    return () => track.removeEventListener('scroll', updateActive)
  }, [updateActive])

  const goTo = (index: number) => {
    const track = trackRef.current
    if (!track) return
    const children = Array.from(track.children) as HTMLElement[]
    const clamped = Math.max(0, Math.min(children.length - 1, index))
    const target = children[clamped]
    if (!target) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const pad = Number.parseFloat(getComputedStyle(track).paddingInlineStart || '0') || 0
    track.scrollTo({
      left: Math.max(0, target.offsetLeft - pad),
      behavior: reduce ? 'auto' : 'smooth',
    })
  }

  return (
    <div>
      <div
        ref={trackRef}
        className="rail flex items-stretch gap-5 overflow-x-auto pt-2 pb-6"
        style={
          {
            paddingInline: railPadding,
            scrollPaddingInline: railPadding,
            '--rail-media': mediaMin ? `${mediaMin}px` : 'auto',
          } as CSSProperties
        }
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') {
            event.preventDefault()
            goTo(active + 1)
          }
          if (event.key === 'ArrowLeft') {
            event.preventDefault()
            goTo(active - 1)
          }
        }}
      >
        {items.map((item, index) => (
          <div
            key={item.index}
            className={cn(
              'flex shrink-0 flex-col self-stretch',
              index === 0 ? 'w-[86%] sm:w-[64%] lg:w-[46%]' : 'w-[80%] sm:w-[48%] lg:w-[32%]',
            )}
            aria-label={`Slide ${index + 1} of ${items.length}`}
          >
            <WorkCard item={item} layout={workCardLayout(item)} equalHeight />
          </div>
        ))}
      </div>

      <div className="site-container mt-2 flex items-center justify-between">
        <div className="flex items-center gap-2" role="tablist" aria-label="Choose slide">
          {items.map((item, index) => (
            <button
              key={item.index}
              type="button"
              role="tab"
              aria-selected={active === index}
              aria-label={`Go to ${item.title} ${item.index}`}
              onClick={() => goTo(index)}
              className={cn(
                'h-1.5 rounded-full transition-all duration-500 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-reduce:transition-none',
                active === index
                  ? 'w-10 bg-primary shadow-[0_0_12px_rgba(212,175,55,0.6)]'
                  : 'w-4 bg-muted-foreground/25 hover:bg-muted-foreground/50',
              )}
            />
          ))}
          <span className="ml-3 font-mono text-[11px] tracking-[0.16em] text-muted-foreground/70">
            {String(active + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
          </span>
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => goTo(active - 1)}
            disabled={active === 0}
            aria-label="Previous project"
          >
            <ChevronLeft />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => goTo(active + 1)}
            disabled={active === items.length - 1}
            aria-label="Next project"
          >
            <ChevronRight />
          </Button>
        </div>
      </div>
    </div>
  )
}
