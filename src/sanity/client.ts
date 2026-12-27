// Image helpers for the About blocks. Content used to come from Sanity; the site now uses its own
// images (plain URLs), so the Sanity libraries are no longer loaded.

type ImageLike = string | { asset?: { _ref?: string; _id?: string; url?: string } } | null | undefined

export function hasSanityImage(source: unknown): boolean {
  if (typeof source === 'string') return source.length > 0
  if (!source || typeof source !== 'object') return false
  const img = source as Exclude<ImageLike, string | null | undefined>
  return Boolean(img.asset?.url)
}

export function getImageUrl(source: unknown, _options?: { width?: number; height?: number }): string | null {
  void _options
  if (typeof source === 'string') return source || null
  if (source && typeof source === 'object') return (source as { asset?: { url?: string } }).asset?.url || null
  return null
}
