import type { MetadataRoute } from 'next'

import { isPreviewDeployment } from '@/lib/preview'

// Required for `output: 'export'` (GitHub Pages preview).
export const dynamic = 'force-static'

export default function robots(): MetadataRoute.Robots {
  if (isPreviewDeployment()) {
    return {
      rules: {
        userAgent: '*',
        disallow: '/',
      },
    }
  }

  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: 'https://christianjwallace.com/sitemap.xml',
  }
}
