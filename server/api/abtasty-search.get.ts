import { useRuntimeConfig } from '#imports'
import { getQuery, setHeader, setResponseStatus } from 'h3'
import { getSelectedVendor } from '@/server/utils/vendors'

const coerceToStrings = (value: unknown): string[] => {
  if (value === null || value === undefined) return []
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return [String(value)]
  }
  return []
}

const asArray = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value.flatMap(coerceToStrings).filter(Boolean)
  }
  return coerceToStrings(value).filter(Boolean)
}

const appendValues = (url: URL, name: string, values: string[]) => {
  for (const value of values) {
    if (value) url.searchParams.append(name, value)
  }
}

export default defineEventHandler(async (event) => {
  setHeader(event, 'cache-control', 'private, no-store, max-age=0')
  setHeader(event, 'pragma', 'no-cache')
  setHeader(event, 'expires', '0')

  const query = getQuery(event)
  const wildcard = query.wildcard === 'true'
  const textInput = typeof query.text === 'string' ? query.text.trim() : ''
  const text = textInput || (wildcard ? '*' : '')

  const config = useRuntimeConfig()
  const baseRaw = (config.public?.productsApiBase as string)
    || (config.public?.apiBase as string)
    || 'https://demo.live-server1.com/store-api'
  const base = String(baseRaw).replace(/\/+$/, '')

  const url = new URL(`${base}/search`)
  url.searchParams.set('q', text)

  if (typeof query.page === 'string' || typeof query.page === 'number') {
    url.searchParams.set('page', String(query.page))
  }
  if (typeof query.hitsPerPage === 'string' || typeof query.hitsPerPage === 'number') {
    url.searchParams.set('hitsPerPage', String(query.hitsPerPage))
  }

  appendValues(url, 'category', asArray(query.category).map((v) => v.trim()).filter(Boolean))
  appendValues(url, 'brand', asArray(query.brand).map((v) => v.trim()).filter(Boolean))
  appendValues(url, 'size', asArray(query.size).map((v) => v.trim()).filter(Boolean))
  appendValues(url, 'color', asArray(query.color).map((v) => v.trim()).filter(Boolean))
  appendValues(url, 'material', asArray(query.material).map((v) => v.trim()).filter(Boolean))

  if (typeof query.priceMin === 'string' && query.priceMin !== '') {
    url.searchParams.set('priceMin', query.priceMin)
  }
  if (typeof query.priceMax === 'string' && query.priceMax !== '') {
    url.searchParams.set('priceMax', query.priceMax)
  }
  if (typeof query.sort === 'string' && query.sort) {
    url.searchParams.set('sort', query.sort)
  }
  if (query.facets === 'false') {
    url.searchParams.set('facets', 'false')
  }

  const skipVendor = query.skipVendor === 'true'
  const vendorOverride = typeof query.vendor === 'string' ? query.vendor.trim() : ''
  const vendorId = skipVendor ? '' : (vendorOverride ? vendorOverride : await getSelectedVendor(event))
  if (vendorId) {
    url.searchParams.set('vendor', vendorId)
  }

  const upstream = url.toString()

  try {
    const response = await fetch(upstream)
    if (!response.ok) {
      const body = await response.text()
      console.error('[Search] upstream error', { status: response.status, body, url: upstream })
      setResponseStatus(event, response.status, 'Search upstream error')
      return { error: true, statusCode: response.status, statusMessage: 'Search upstream error', url: upstream, body }
    }
    const payload = await response.json()
    return payload
  } catch (error) {
    console.error('[Search] request failed', error)
    setResponseStatus(event, 502, 'Failed to load search results')
    return {
      error: true,
      statusCode: 502,
      statusMessage: 'Failed to load search results',
      url: upstream,
      body: error instanceof Error ? error.message : String(error)
    }
  }
})
