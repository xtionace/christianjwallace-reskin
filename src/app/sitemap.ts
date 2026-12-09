import type { MetadataRoute } from 'next'

import { isPreviewDeployment } from '@/lib/preview'

const paths = ['/', '/work', '/work/att', '/work/t-mobile', '/work/biobuild', '/about', '/contact']

// Required for `output: 'export'` (GitHub Pages preview).
export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  if (isPreviewDeployment()) return []

  return paths.map((path) => ({
    url: path === '/' ? 'https://christianjwallace.com' : `https://christianjwallace.com${path}`,
    lastModified: new Date(),
  }))
}
