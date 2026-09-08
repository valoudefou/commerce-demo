export const PLACEHOLDER_IMAGE = '/images/placeholder.svg'

const isLocalPath = (value: string) => value.startsWith('/') && !value.startsWith('//')

export function proxiedImageUrl(value?: string | null): string {
  if (!value) return PLACEHOLDER_IMAGE

  const trimmed = String(value).trim()
  if (!trimmed) return PLACEHOLDER_IMAGE
  if (trimmed.startsWith('data:')) return trimmed
  if (trimmed.startsWith('/api/image')) return trimmed
  if (isLocalPath(trimmed)) return trimmed

  try {
    const url = new URL(trimmed)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return PLACEHOLDER_IMAGE
    }
    return `/api/image?url=${encodeURIComponent(url.toString())}`
  } catch {
    return PLACEHOLDER_IMAGE
  }
}
