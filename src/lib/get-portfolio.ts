import { defaultPortfolio } from '@/content/portfolio'
import type { Portfolio } from '@/content/types'

/** Public copy lives in src/content/portfolio.ts. There is no CMS and no database. */
export function getPortfolio(): Portfolio {
  return defaultPortfolio
}
