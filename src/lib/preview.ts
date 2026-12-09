/** True when this deployment should stay out of search indexes. */
export function isPreviewDeployment() {
  return (
    process.env.VERCEL_ENV === 'preview' ||
    process.env.PAGES_PREVIEW === '1' ||
    process.env.NEXT_PUBLIC_PAGES_PREVIEW === '1'
  )
}

/** True for the static GitHub Pages preview build only. */
export function isPagesPreview() {
  return (
    process.env.PAGES_PREVIEW === '1' || process.env.NEXT_PUBLIC_PAGES_PREVIEW === '1'
  )
}
