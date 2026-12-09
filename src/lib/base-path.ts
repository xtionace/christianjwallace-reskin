/** Prefix a root-absolute public path with Next.js `basePath` when present. */
export function withBasePath(assetPath: string) {
  if (!assetPath.startsWith('/')) return assetPath
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
  if (!base) return assetPath
  if (assetPath === base || assetPath.startsWith(`${base}/`)) return assetPath
  return `${base}${assetPath}`
}
