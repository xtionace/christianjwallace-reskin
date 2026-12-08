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
