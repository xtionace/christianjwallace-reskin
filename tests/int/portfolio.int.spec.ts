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
    expect(biobuild?.gallery.map((item) => item.caption)).toEqual([
      'Slab pour, San Carlos City',
      'Post clusters on piers, slab pour',
      'Rice-husk fiber block under a direct flame.',
      'Bamboo roof frame, San Carlos City',
    ])
    expect(biobuild?.gallery.map((item) => item.url)).toEqual([
      '/media/biobuild-hero-v2.jpg',
      '/media/biobuild-materials-v2.jpg',
      '/media/biobuild-card-loop.mp4',
      '/media/biobuild-detail-v2.jpg',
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
  })
})
