import { describe, expect, it } from 'vitest'

import { defaultPortfolio } from '@/content/portfolio'
import { getPortfolio } from '@/lib/get-portfolio'

describe('portfolio content', () => {
  it('serves the static portfolio with no database', () => {
    expect(getPortfolio()).toBe(defaultPortfolio)
    expect(defaultPortfolio.settings.email).toBe('contact@christianjwallace.com')
    expect(defaultPortfolio.pages.map((page) => page.slug)).toEqual([
      'home',
      'work',
      'about',
      'contact',
    ])
  })

  it('frames AT&T as current work and BioBuild as a side project', () => {
    const home = defaultPortfolio.pages.find((page) => page.slug === 'home')
    const selected = home?.blocks.find((block) => block.key === 'selected')
    const now = home?.blocks.find((block) => block.key === 'session-01')
    const side = home?.blocks.find((block) => block.key === 'session-02')
    const work = defaultPortfolio.pages.find((page) => page.slug === 'work')
    const aboutNow = defaultPortfolio.pages
      .find((page) => page.slug === 'about')
      ?.blocks.find((block) => block.key === 'currently')
    const att = defaultPortfolio.projects.find((project) => project.caseSlug === 'att')
    const siteText = JSON.stringify(defaultPortfolio)

    expect(selected?.title).toBe('AT&T, plus')
    expect(selected?.kicker).toBe('selected work.')
    expect(selected?.body).toContain('Currently principal software engineer at AT&T')
    expect(selected?.body).toContain('BioBuild is a side project')
    expect(now?.title).toBe('Principal Software Engineer, AT&T')
    expect(side?.label).toBe('SIDE PROJECT')
    expect(work?.lede).toContain('BioBuild is a side project')
    expect(aboutNow?.kicker).toBe('Side project: BioBuild Systems')
    expect(aboutNow?.meta).toBe('AT&T · Sep 2023 — Present')
    expect(att?.year).toBe('Sep 2023 — Present')
    expect(att?.dates).toBe('Sep 2023 — Present')
    expect(att?.index).toBe('01')
    expect(siteText).not.toMatch(/\bSWE\b/)
    expect(defaultPortfolio.projects.map((project) => project.title)).toEqual([
      'AT&T',
      'T-Mobile',
      'Microsoft',
      'Winshuttle',
      'OptumCare',
      'McGraw-Hill',
      'Amazon',
      'Fusion Partners',
      'BioBuild Systems',
    ])
    expect(defaultPortfolio.projects.map((project) => project.index)).toEqual([
      '01',
      '02',
      '03',
      '04',
      '05',
      '06',
      '07',
      '08',
      '09',
    ])
  })

  it('uses the San Carlos City BioBuild captions', () => {
    const biobuild = defaultPortfolio.projects.find((project) => project.caseSlug === 'biobuild')
    const problemLead = biobuild?.gallery.find(
      (item) => item.placement === 'problem' && (item.fit ?? 'lead') === 'lead',
    )
    const approachLead = biobuild?.gallery.find(
      (item) => item.placement === 'approach' && (item.fit ?? 'lead') === 'lead',
    )
    const thumbs = biobuild?.gallery.filter((item) => item.fit === 'thumb') ?? []

    expect(problemLead?.url).toBe('/media/biobuild-v3-04-crew-lifting-curved-block.jpg')
    expect(problemLead?.caption).toContain('curved block')
    expect(problemLead?.caption.toLowerCase()).not.toContain('slab')
    expect(approachLead?.url).toBe('/media/biobuild-card-loop.mp4')
    expect(biobuild?.gallery.map((item) => item.url)).toEqual([
      '/media/biobuild-v3-04-crew-lifting-curved-block.jpg',
      '/media/biobuild-card-loop.mp4',
      '/media/biobuild-v3-06-circular-wall-blocks-cylinders.jpg',
      '/media/biobuild-v3-09-plastered-round-wall-bamboo.jpg',
    ])
    expect(biobuild?.gallery.every((item) => item.caption.length > 0)).toBe(true)
    expect(biobuild?.gallery.some((item) => item.url.includes('biobuild-materials-v2'))).toBe(false)
    expect(thumbs).toEqual([])
    const v3 = biobuild?.gallery.filter((item) => item.url.includes('biobuild-v3-')) ?? []
    expect(v3.map((item) => item.url)).toEqual([
      '/media/biobuild-v3-04-crew-lifting-curved-block.jpg',
      '/media/biobuild-v3-06-circular-wall-blocks-cylinders.jpg',
      '/media/biobuild-v3-09-plastered-round-wall-bamboo.jpg',
    ])

    const text = JSON.stringify(biobuild)
    expect(text).not.toContain('Plate 01')
    expect(text).not.toContain('Visual direction')
    expect(text).not.toContain('fire resistant')
    expect(text).toContain('biobuild-card-loop')
    expect(text).not.toContain('ecocrete')
    expect(text.toLowerCase()).not.toContain('hemp')
    expect(text.toLowerCase()).not.toContain('carbon')
    expect(text).toContain('75% lime, 25% cement')
    expect(text).not.toMatch(/biobuild-v3-.*\.webp/)
  })
})
