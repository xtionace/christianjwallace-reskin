import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const isPagesPreview = process.env.PAGES_PREVIEW === '1'
const pagesBasePath = '/christianjwallace-reskin'

const nextConfig: NextConfig = {
  ...(isPagesPreview
    ? {
        output: 'export' as const,
        basePath: pagesBasePath,
        assetPrefix: pagesBasePath,
        trailingSlash: true,
        // Contact int tests import the stashed /api/contact route during preview builds.
        typescript: {
          tsconfigPath: 'tsconfig.pages-preview.json',
        },
        images: {
          unoptimized: true,
          localPatterns: [
            {
              pathname: '/media/**',
            },
          ],
        },
        env: {
          NEXT_PUBLIC_PAGES_PREVIEW: '1',
          NEXT_PUBLIC_BASE_PATH: pagesBasePath,
        },
      }
    : {
        images: {
          localPatterns: [
            {
              pathname: '/media/**',
            },
          ],
        },
        async headers() {
          if (process.env.VERCEL_ENV !== 'preview') return []
          return [
            {
              source: '/:path*',
              headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
            },
          ]
        },
      }),
  experimental: {
    globalNotFound: true,
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default nextConfig
