import { useRuntimeConfig } from '#imports'
import { getQuery, setHeader, setResponseStatus } from 'h3'
import { getSelectedVendor } from '@/server/utils/vendors'

const DEFAULT_CATEGORY_ID = 'Shoes'

export default defineEventHandler(async (event) => {
  setHeader(event, 'cache-control', 'private, no-store, max-age=0')
  setHeader(event, 'pragma', 'no-cache')
  setHeader(event, 'expires', '0')

  const query = getQuery(event)
  const categoryId = (typeof query.category_id === 'string' && query.category_id.trim())
    || DEFAULT_CATEGORY_ID
  const limitRaw = Number.parseInt(String(query.limit ?? '48'), 10)
  const limit = Number.isFinite(limitRaw) && limitRaw > 0 ? Math.min(limitRaw, 100) : 48
  const pageRaw = Number.parseInt(String(query.page ?? '0'), 10)
  const page = Number.isFinite(pageRaw) && pageRaw >= 0 ? pageRaw : 0
  const skipVendor = query.skipVendor === 'true'
  const vendorOverride = typeof query.vendor === 'string' ? query.vendor.trim() : ''
  const vendor = skipVendor ? '' : (vendorOverride || (await getSelectedVendor(event)))

  const config = useRuntimeConfig()
  const baseRaw = (config.public?.productsApiBase as string)
    || (config.public?.apiBase as string)
    || 'https://demo.live-server1.com/store-api'
  const base = String(baseRaw).replace(/\/+$/, '')

  const url = new URL(`${base}/search`)
  url.searchParams.set('q', '*')
  url.searchParams.set('category', categoryId)
  url.searchParams.set('hitsPerPage', String(limit))
  url.searchParams.set('page', String(page))
  url.searchParams.set('sort', 'newest')
  url.searchParams.set('facets', 'false')
  if (vendor) url.searchParams.set('vendor', vendor)

  try {
    const response = await fetch(url.toString())
    if (!response.ok) {
      const body = await response.text()
      console.error('[Merch] upstream error', { status: response.status, body, url: url.toString() })
      setResponseStatus(event, response.status, 'Merch upstream error')
      return { error: true, statusCode: response.status, statusMessage: 'Merch upstream error', url: url.toString(), body }
    }
    const payload = await response.json() as {
      hits?: unknown[]
      totalHits?: number
      totalPages?: number
      hitsPerPage?: number
      page?: number
    }

    return {
      hits: Array.isArray(payload.hits) ? payload.hits : [],
      totalHits: typeof payload.totalHits === 'number' ? payload.totalHits : 0,
      totalPages: typeof payload.totalPages === 'number' ? payload.totalPages : 0,
      hitsPerPage: typeof payload.hitsPerPage === 'number' ? payload.hitsPerPage : limit,
      page: typeof payload.page === 'number' ? payload.page : page,
      strategy: `category:${categoryId}`,
      categoryId,
      merchId: null
    }
  } catch (error) {
    console.error('[Merch] request failed', error)
    setResponseStatus(event, 502, 'Failed to load merchandising results')
    return {
      error: true,
      statusCode: 502,
      statusMessage: 'Failed to load merchandising results',
      url: url.toString(),
      body: error instanceof Error ? error.message : String(error)
    }
  }
})
