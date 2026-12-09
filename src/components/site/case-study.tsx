import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Check, ShieldCheck } from 'lucide-react'

import { CardLoop } from '@/components/site/card-loop'
import { CaseMeta } from '@/components/site/case-meta'
import { ClosingCta } from '@/components/site/closing-cta'
import { CtaLink } from '@/components/site/cta-link'
import { Reveal } from '@/components/site/reveal'
import { ScreenshotPlate } from '@/components/site/screenshot-plate'
import { BIOBUILD_FIRE_LOOP, BIOBUILD_FIRE_POSTER } from '@/content/portfolio'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { GatedLoopDiagram, TokenThemeDiagram } from '@/components/site/card-visuals'
import { paragraphs, type GalleryFit, type Portfolio, type ProjectContent } from '@/content/types'

function galleryItems(
  project: ProjectContent,
  placement: ProjectContent['gallery'][number]['placement'],
  fit: GalleryFit = 'lead',
) {
  return project.gallery.filter((item) => {
    if (item.placement !== placement) return false
    const itemFit = item.fit ?? 'lead'
    return itemFit === fit
  })
}

function galleryFor(
  project: ProjectContent,
  placement: ProjectContent['gallery'][number]['placement'],
) {
  return galleryItems(project, placement, 'lead')[0]
}

function GallerySupportGrid({ items }: { items: ProjectContent['gallery'] }) {
  if (items.length === 0) return null
  return (
    <ul className="mt-5 grid gap-4 sm:grid-cols-2">
      {items.map((item) => (
        <li key={item.url}>
          <figure className="overflow-hidden rounded-2xl border border-border">
            <div className="relative aspect-[4/3]">
              <Image
                src={item.url}
                alt={item.alt}
                fill
                loading="lazy"
                className="object-cover"
                sizes="(min-width: 1024px) 340px, (min-width: 640px) 45vw, 100vw"
              />
            </div>
            {item.caption ? (
              <figcaption className="border-t border-border bg-card px-4 py-3 font-mono text-[11px] tracking-[0.16em] text-muted-foreground/70 uppercase">
                {item.caption}
              </figcaption>
            ) : null}
          </figure>
        </li>
      ))}
    </ul>
  )
}

function GalleryThumbRow({ items }: { items: ProjectContent['gallery'] }) {
  if (items.length === 0) return null
  return (
    <ul className="mt-5 flex flex-wrap gap-3">
      {items.map((item) => (
        <li key={item.url} className="w-[7.5rem] sm:w-[8.5rem]">
          <figure className="overflow-hidden rounded-xl border border-border">
            <div className="relative h-40 w-full bg-card">
              <Image
                src={item.url}
                alt={item.alt}
                fill
                loading="lazy"
                className="object-cover"
                sizes="136px"
              />
            </div>
            {item.caption ? (
              <figcaption className="border-t border-border bg-card px-2.5 py-2 text-[11px] leading-snug text-muted-foreground">
                {item.caption}
              </figcaption>
            ) : null}
          </figure>
        </li>
      ))}
    </ul>
  )
}

export function CaseStudy({
  portfolio,
  project,
}: {
  portfolio: Portfolio
  project: ProjectContent
}) {
  const hero = galleryFor(project, 'hero')
  const problem = galleryFor(project, 'problem')
  const problemSupport = galleryItems(project, 'problem', 'support')
  const problemThumbs = galleryItems(project, 'problem', 'thumb')
  const approach = galleryFor(project, 'approach')
  const approachThumbs = galleryItems(project, 'approach', 'thumb')
  const resultPhoto = galleryFor(project, 'result')
  const resultLeads = galleryItems(project, 'result', 'lead')
  const resultSupport = galleryItems(project, 'result', 'support')
  const resultThumbs = galleryItems(project, 'result', 'thumb')
  const sections = project.sections.map((section) => ({
    id: section.anchor,
    label: section.eyebrow || section.title,
  }))

  return (
    <>
      <section className="relative overflow-hidden border-b border-border bg-[linear-gradient(180deg,var(--card),var(--background))]">
        <div className="site-container pt-12 pb-12 md:pt-16">
          <Link
            href="/work"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="size-4" aria-hidden="true" /> Work index
          </Link>
          <div className="mt-10 flex flex-wrap items-center gap-3 font-mono text-[11px] tracking-[0.2em] uppercase">
            <span className="text-primary">
              {project.kind === 'case' ? `Case ${project.index}` : `Summary ${project.index}`}
            </span>
            <span className="h-px w-8 bg-white/20" aria-hidden="true" />
            {project.kind === 'case' ? (
              <Badge
                variant="gold"
                className="h-auto px-2.5 py-1 font-mono text-[11px] tracking-[0.16em] uppercase"
              >
                Case study
              </Badge>
            ) : (
              <Badge
                variant="gold"
                className="h-auto px-2.5 py-1 font-mono text-[11px] tracking-[0.16em] uppercase"
              >
                Résumé summary
              </Badge>
            )}
          </div>
          <h1 className="mt-6 max-w-5xl font-display text-5xl leading-[0.98] font-semibold tracking-[-0.03em] text-foreground md:text-8xl">
            {project.title}
          </h1>
          <p className="mt-6 max-w-2xl text-xl leading-relaxed text-muted-foreground">
            {project.caseSlug === 'biobuild' ? (
              <>
                <span className="text-foreground">Natural Building · Philippine-Made.</span> Bamboo
                frames and rice-husk fiber blocks with a lime-dominant binder — explained plainly,
                from San Carlos City.
              </>
            ) : (
              project.summary
            )}
          </p>
        </div>
        {hero ? (
          <div className="site-container pb-16">
            <div className="relative overflow-hidden rounded-3xl border border-moss/30 shadow-[0_40px_120px_-50px_rgba(42,157,143,0.6)]">
              <div className="relative aspect-[16/9] md:aspect-[21/9]">
                <Image
                  src={hero.url}
                  alt={hero.alt}
                  fill
                  priority
                  className="object-cover"
                  sizes="(min-width: 1320px) 1272px, 100vw"
                />
              </div>
              <div
                className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgba(7,8,12,0.85))]"
                aria-hidden="true"
              />
              {hero.caption ? (
                <span className="absolute bottom-5 left-5 font-mono text-[10px] tracking-[0.2em] text-foreground/80 uppercase">
                  {hero.caption}
                </span>
              ) : null}
            </div>
          </div>
        ) : project.caseSlug === 'att' ? (
          <div className="site-container pb-16">
            <GatedLoopDiagram variant="full" />
          </div>
        ) : project.caseSlug === 't-mobile' ? (
          <div className="site-container pb-16">
            <TokenThemeDiagram variant="full" />
          </div>
        ) : (
          <div className="pb-4" />
        )}
      </section>

      <div className="site-container grid gap-12 py-20 lg:grid-cols-[300px_1fr] lg:gap-16">
        <CaseMeta
          rows={
            project.kind === 'case'
              ? [
                  { label: 'Role', value: project.role },
                  {
                    label: project.dates ? 'Dates' : 'Year',
                    value: project.dates || project.year,
                  },
                  { label: 'Location', value: project.location },
                ]
              : [
                  { label: 'Role', value: project.role },
                  { label: 'Dates', value: project.dates },
                  ...(project.location ? [{ label: 'Location', value: project.location }] : []),
                ]
          }
          tags={project.stack}
          liveUrl={project.liveUrl}
          liveLabel={project.liveLabel}
          log={project.log}
          accent={project.accent}
          sections={sections}
        />

        <div className="flex min-w-0 flex-col gap-24">
          {project.kind === 'corporate' && project.ndaNote ? (
            <Reveal>
              <Alert className="border-primary/20 bg-primary/5">
                <ShieldCheck className="text-primary" />
                <AlertTitle>Full case study coming later</AlertTitle>
                <AlertDescription>{project.ndaNote}</AlertDescription>
              </Alert>
            </Reveal>
          ) : null}

          {project.sections.map((section, index) => (
            <section
              key={section.anchor}
              id={section.anchor}
              aria-labelledby={`${section.anchor}-title`}
              className="scroll-mt-24"
            >
              <Reveal>
                <p className="mb-4 font-mono text-xs tracking-[0.2em] text-primary uppercase">
                  {section.eyebrow}
                </p>
                <h2
                  id={`${section.anchor}-title`}
                  className={
                    !section.body
                      ? 'font-display text-3xl font-semibold tracking-tight text-muted-foreground/70 md:text-4xl'
                      : 'max-w-3xl font-display text-3xl leading-tight font-semibold tracking-tight text-foreground md:text-4xl'
                  }
                >
                  {section.title}
                </h2>
                {paragraphs(section.body).length > 0 ? (
                  <div className="mt-6 flex max-w-2xl flex-col gap-4 text-base leading-relaxed text-muted-foreground md:text-lg">
                    {paragraphs(section.body).map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                ) : (
                  <div className="mt-6 flex max-w-2xl flex-col gap-3" aria-hidden="true">
                    <div className="h-3 w-full rounded-full bg-white/4" />
                    <div className="h-3 w-11/12 rounded-full bg-white/4" />
                    <div className="h-3 w-3/4 rounded-full bg-white/4" />
                  </div>
                )}
              </Reveal>

              {index === 0 && problem ? (
                <Reveal delay={0.1} className="mt-10">
                  <figure className="overflow-hidden rounded-2xl border border-border">
                    <div className="relative aspect-[16/9]">
                      <Image
                        src={problem.url}
                        alt={problem.alt}
                        fill
                        loading="lazy"
                        className="object-cover"
                        sizes="(min-width: 1024px) 720px, 100vw"
                      />
                    </div>
                    {problem.caption ? (
                      <figcaption className="border-t border-border bg-card px-5 py-copy font-mono text-[11px] tracking-[0.18em] text-muted-foreground/70 uppercase">
                        {problem.caption}
                      </figcaption>
                    ) : null}
                  </figure>
                  <GallerySupportGrid items={problemSupport} />
                  <GalleryThumbRow items={problemThumbs} />
                </Reveal>
              ) : null}

              {index === 1 && approach ? (
                <Reveal delay={0.1} className="mt-10">
                  <div className="grid gap-5 md:grid-cols-[1.2fr_1fr]">
                    {project.caseSlug === 'biobuild' ? (
                      <figure className="overflow-hidden rounded-2xl border border-border">
                        <div className="relative aspect-[16/10] bg-card">
                          <CardLoop
                            src={BIOBUILD_FIRE_LOOP}
                            poster={BIOBUILD_FIRE_POSTER}
                            alt={approach.alt}
                          />
                        </div>
                        {approach.caption ? (
                          <figcaption className="border-t border-border bg-card px-5 py-copy text-sm leading-relaxed text-muted-foreground">
                            {approach.caption}
                          </figcaption>
                        ) : null}
                      </figure>
                    ) : (
                      <figure className="relative min-h-64 overflow-hidden rounded-2xl border border-border">
                        <Image
                          src={approach.url}
                          alt={approach.alt}
                          fill
                          loading="lazy"
                          className="object-cover"
                          sizes="(min-width: 768px) 50vw, 100vw"
                        />
                      </figure>
                    )}
                    <ul className="grid gap-3">
                      {project.highlights.map((highlight) => (
                        <li key={highlight.title} className="luminous rounded-2xl bg-card p-5">
                          <p className="font-display text-lg font-semibold text-foreground">
                            {highlight.title}
                          </p>
                          <p className="mt-1 text-sm text-muted-foreground">{highlight.body}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <GalleryThumbRow items={approachThumbs} />
                </Reveal>
              ) : null}

              {index === 1 && !approach && project.highlights.length > 0 ? (
                <Reveal delay={0.1}>
                  <ul className="mt-10 grid gap-3 md:grid-cols-3">
                    {project.highlights.map((highlight) => (
                      <li key={highlight.title} className="luminous rounded-2xl bg-card p-5">
                        <p className="font-display text-lg font-semibold text-foreground">
                          {highlight.title}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">{highlight.body}</p>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              ) : null}

              {index === 2 && resultLeads.length === 2 ? (
                <Reveal delay={0.1} className="mt-10">
                  <div className="grid items-start gap-5 md:grid-cols-[9fr_16fr]">
                    {resultLeads.map((item, itemIndex) => (
                      <figure
                        key={item.url}
                        className="overflow-hidden rounded-2xl border border-border"
                      >
                        <div
                          className={
                            itemIndex === 0 ? 'relative aspect-[3/4]' : 'relative aspect-[4/3]'
                          }
                        >
                          <Image
                            src={item.url}
                            alt={item.alt}
                            fill
                            loading="lazy"
                            className="object-cover"
                            sizes={
                              itemIndex === 0
                                ? '(min-width: 1024px) 260px, (min-width: 768px) 36vw, 100vw'
                                : '(min-width: 1024px) 460px, (min-width: 768px) 64vw, 100vw'
                            }
                          />
                        </div>
                        {item.caption ? (
                          <figcaption className="border-t border-border bg-card px-4 py-3 font-mono text-[11px] tracking-[0.16em] text-muted-foreground/70 uppercase">
                            {item.caption}
                          </figcaption>
                        ) : null}
                      </figure>
                    ))}
                  </div>
                </Reveal>
              ) : index === 2 && resultPhoto ? (
                <Reveal delay={0.1} className="mt-10">
                  <figure className="overflow-hidden rounded-2xl border border-border">
                    <div className="relative aspect-[4/3]">
                      <Image
                        src={resultPhoto.url}
                        alt={resultPhoto.alt}
                        fill
                        loading="lazy"
                        className="object-cover"
                        sizes="(min-width: 1024px) 720px, 100vw"
                      />
                    </div>
                    {resultPhoto.caption ? (
                      <figcaption className="border-t border-border bg-card px-5 py-copy font-mono text-[11px] tracking-[0.18em] text-muted-foreground/70 uppercase">
                        {resultPhoto.caption}
                      </figcaption>
                    ) : null}
                  </figure>
                  <GallerySupportGrid items={resultSupport} />
                  <GalleryThumbRow items={resultThumbs} />
                </Reveal>
              ) : null}

              {index === 2 && project.facts.length > 0 ? (
                <Reveal delay={0.1} className="mt-10">
                  <div
                    className={
                      project.accent === 'gold'
                        ? 'relative overflow-hidden rounded-2xl border border-primary/30 bg-card p-6 md:p-8'
                        : 'relative overflow-hidden rounded-2xl border border-moss/30 bg-card p-6 md:p-8'
                    }
                  >
                    <span
                      className={
                        project.accent === 'gold'
                          ? 'absolute inset-y-0 left-0 w-[3px] bg-primary'
                          : 'absolute inset-y-0 left-0 w-[3px] bg-moss'
                      }
                      aria-hidden="true"
                    />
                    <p
                      className={
                        project.accent === 'gold'
                          ? 'font-mono text-[11px] tracking-[0.2em] text-primary uppercase'
                          : 'font-mono text-[11px] tracking-[0.2em] text-moss uppercase'
                      }
                    >
                      {project.caseSlug === 'biobuild' ? 'Site facts' : 'Facts'}
                    </p>
                    <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                      {project.facts.map((fact) => (
                        <li key={fact} className="flex items-start gap-3 text-sm text-foreground">
                          <Check
                            className={
                              project.accent === 'gold'
                                ? 'mt-0.5 size-4 shrink-0 text-primary'
                                : 'mt-0.5 size-4 shrink-0 text-moss'
                            }
                            aria-hidden="true"
                          />
                          {fact}
                        </li>
                      ))}
                    </ul>
                    {project.liveUrl ? (
                      <div className="mt-8">
                        <CtaLink
                          href={project.liveUrl}
                          external
                          variant="ghost"
                          className="h-auto max-w-full min-h-12 py-3 whitespace-normal"
                        >
                          Visit {project.liveLabel || 'the live site'}
                        </CtaLink>
                      </div>
                    ) : null}
                  </div>
                </Reveal>
              ) : null}
            </section>
          ))}

          {project.plates.length > 0 ? (
            <section aria-labelledby="plates-title">
              <Reveal>
                <h2
                  id="plates-title"
                  className="mb-6 font-mono text-xs tracking-[0.2em] text-primary uppercase"
                >
                  Screenshot plates
                </h2>
                <div className="grid gap-5 md:grid-cols-2">
                  {project.plates.map((plate) => (
                    <ScreenshotPlate key={plate.label} label={plate.label} aspect={plate.aspect} />
                  ))}
                </div>
              </Reveal>
            </section>
          ) : null}

          {project.nextHref ? (
            <Link
              href={project.nextHref}
              className="group flex items-center justify-between rounded-2xl border border-border p-6 transition-colors hover:border-crimson/50"
            >
              <span>
                <span className="block font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase">
                  Next — {project.nextIndex}
                </span>
                <span className="mt-1 block font-display text-2xl font-semibold text-foreground">
                  {project.nextTitle}
                </span>
              </span>
              <ArrowRight
                className="size-5 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-crimson-soft motion-reduce:transition-none"
                aria-hidden="true"
              />
            </Link>
          ) : null}
        </div>
      </div>

      <ClosingCta closing={project.closing} email={portfolio.settings.email} />
    </>
  )
}
