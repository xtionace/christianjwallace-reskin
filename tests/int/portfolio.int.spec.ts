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
      '',
    ])
    const text = JSON.stringify(biobuild)
    expect(text).not.toContain('Plate 01')
    expect(text).not.toContain('Visual direction')
  })
})
