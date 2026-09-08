import { getQuery, setHeader } from 'h3'

import { PLACEHOLDER_IMAGE } from '@/utils/proxiedImage'

const MAX_IMAGE_BYTES = 8 * 1024 * 1024
const MAX_REDIRECTS = 4

const isPrivateIPv4 = (hostname: string) => {
  const parts = hostname.split('.').map((part) => Number(part))
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) {
    return false
  }
  const [a, b] = parts
  return (
    a === 0
    || a === 10
    || a === 127
    || (a === 169 && b === 254)
    || (a === 172 && b >= 16 && b <= 31)
    || (a === 192 && b === 168)
    || (a === 100 && b >= 64 && b <= 127)
  )
}

const isBlockedHostname = (hostname: string) => {
  const host = hostname.toLowerCase().replace(/\.+$/, '').replace(/^\[|\]$/g, '')
  if (
    host === 'localhost'
    || host.endsWith('.localhost')
    || host.endsWith('.local')
    || host === 'metadata.google.internal'
    || host === '::1'
    || host.startsWith('fd')
    || host.startsWith('fe80')
  ) {
    return true
  }
  return isPrivateIPv4(host)
}

const isAllowedUrl = (url: URL) => {
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return false
  if (isBlockedHostname(url.hostname)) return false
  if (url.pathname.startsWith('/api/image')) return false
  return true
}

const fetchPublicImage = async (start: URL) => {
  let current = start
  for (let attempt = 0; attempt < MAX_REDIRECTS; attempt += 1) {
    if (!isAllowedUrl(current)) {
      throw new Error(`Blocked image host: ${current.hostname}`)
    }

    const response = await fetch(current.toString(), {
      redirect: 'manual',
      headers: { accept: 'image/*,*/*;q=0.8' }
    })

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location')
      if (!location) {
        throw new Error('Redirect without location')
      }
      current = new URL(location, current)
      continue
    }

    return response
  }

  throw new Error('Too many redirects')
}

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const url = typeof query.url === 'string' ? query.url : ''

  if (!url) {
    return sendRedirect(event, PLACEHOLDER_IMAGE, 302)
  }

  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return sendRedirect(event, PLACEHOLDER_IMAGE, 302)
  }

  try {
    const response = await fetchPublicImage(parsed)

    if (!response.ok || !response.body) {
      throw new Error(`Upstream error: ${response.status}`)
    }

    const contentType = response.headers.get('content-type') || 'application/octet-stream'
    if (!contentType.startsWith('image/') && contentType !== 'application/octet-stream') {
      throw new Error(`Unsupported content type: ${contentType}`)
    }

    const arrayBuffer = await response.arrayBuffer()
    if (arrayBuffer.byteLength > MAX_IMAGE_BYTES) {
      throw new Error(`Image too large: ${arrayBuffer.byteLength}`)
    }

    setHeader(event, 'Content-Type', contentType)
    setHeader(event, 'Cache-Control', 'public, max-age=600')
    return new Uint8Array(arrayBuffer)
  } catch (err) {
    console.error('Image proxy failed', err)
    return sendRedirect(event, PLACEHOLDER_IMAGE, 302)
  }
})
