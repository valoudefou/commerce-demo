import { createError, useRuntimeConfig } from '#imports'
import { getQuery, setHeader, setResponseStatus } from 'h3'
import { getSelectedVendor } from '@/server/utils/vendors'
import { fetchUpstreamJson } from '@/server/utils/upstreamFetch'
import type { RemoteResponse } from '@/server/utils/products'
import { normalizeRemoteProduct } from '@/server/utils/products'

const SEARCH_ENDPOINT = 'https://search-api.abtasty.com/search'
const SEARCH_INDEX = '47c5c9b4ee0a19c9859f47734c1e8200_Catalog'

// Example serialization:
// { categoryField: 'category', category: 'Figure' } -> filters[category][]=Figure
// { categoryField: 'categories_ids', category: '123' } -> filters[categories_ids][]=123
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

const appendListFilter = (url: URL, field: string, values: string[]) => {
  if (!field || values.length === 0) return
  for (const value of values) {
    url.searchParams.append(`filters[${field}][]`, value)
  }
}

const MATERIAL_PATTERNS: Array<{ label: string; pattern: RegExp }> = [
  { label: 'Steel', pattern: /\bsteel\b/i },
  { label: 'Yellow Gold', pattern: /\byellow gold\b/i },
  { label: 'Rose Gold', pattern: /\brose gold\b/i },
  { label: 'White Gold', pattern: /\bwhite gold\b/i },
  { label: 'Gold', pattern: /\bgold\b/i },
  { label: 'Platinum', pattern: /\bplatinum\b/i },
  { label: 'Leather', pattern: /\bleather\b/i },
  { label: 'Calfskin', pattern: /\bcalfskin\b/i },
  { label: 'Alligator', pattern: /\balligator(?:-skin)?\b/i },
  { label: 'Diamond', pattern: /\bdiamond(?:s)?\b/i },
  { label: 'Sapphire', pattern: /\bsapphire(?:s)?\b/i },
  { label: 'Emerald', pattern: /\bemerald(?:s)?\b/i },
  { label: 'Onyx', pattern: /\bonyx\b/i },
  { label: 'Ceramic', pattern: /\bceramic\b/i }
]

const COLOR_PATTERNS: Array<{ label: string; pattern: RegExp }> = [
  { label: 'Black', pattern: /\bblack\b/i },
  { label: 'White', pattern: /\bwhite\b/i },
  { label: 'Blue', pattern: /\bblue\b/i },
  { label: 'Navy', pattern: /\bnavy\b/i },
  { label: 'Red', pattern: /\bred\b/i },
  { label: 'Green', pattern: /\bgreen\b/i },
  { label: 'Grey', pattern: /\bgrey\b|\bgray\b/i },
  { label: 'Silver', pattern: /\bsilver(?:ed)?\b/i },
  { label: 'Gold', pattern: /\bgold(?:en)?\b/i },
  { label: 'Rose Gold', pattern: /\brose gold\b/i },
  { label: 'Yellow Gold', pattern: /\byellow gold\b/i },
  { label: 'White Gold', pattern: /\bwhite gold\b/i },
  { label: 'Burgundy', pattern: /\bburgundy\b/i },
  { label: 'Beige', pattern: /\bbeige\b/i },
  { label: 'Brown', pattern: /\bbrown\b/i },
  { label: 'Champagne', pattern: /\bchampagne\b/i }
]

const extractMaterials = (...values: Array<string | null | undefined>) => {
  const haystack = values.filter(Boolean).join(' ')
  if (!haystack.trim()) return []
  return MATERIAL_PATTERNS
    .filter(({ pattern }) => pattern.test(haystack))
    .map(({ label }) => label)
}

const extractColors = (...values: Array<string | null | undefined>) => {
  const haystack = values.filter(Boolean).join(' ')
  if (!haystack.trim()) return []
  return COLOR_PATTERNS
    .filter(({ pattern }) => pattern.test(haystack))
    .map(({ label }) => label)
}

const matchesSelectedValues = (available: string[], selected: string[]) => {
  if (!selected.length) return true
  const normalizedAvailable = new Set(available.map((value) => value.trim().toLowerCase()).filter(Boolean))
  return selected.some((value) => normalizedAvailable.has(value.trim().toLowerCase()))
}

const extractVendorFromHit = (hit: Record<string, unknown>): string => {
  const candidates: unknown[] = [
    hit.vendor,
    hit.vendorId,
    hit.vendor_id,
    hit.vendorID,
    hit.vendorid
  ]
  for (const entry of candidates) {
    if (typeof entry === 'string') {
      const trimmed = entry.trim()
      if (trimmed) return trimmed
    }
    if (typeof entry === 'number' && Number.isFinite(entry)) {
      return String(entry)
    }
  }
  return ''
}

export default defineEventHandler(async (event) => {
  setHeader(event, 'cache-control', 'private, no-store, max-age=0')
  setHeader(event, 'pragma', 'no-cache')
  setHeader(event, 'expires', '0')

  const query = getQuery(event)
  const wildcard = query.wildcard === 'true'
  const textInput = typeof query.text === 'string' ? query.text.trim() : ''
  const text = textInput || (wildcard ? '*' : '')

  if (!text) {
    throw createError({
      statusCode: 400,
      statusMessage: 'A search query is required.'
    })
  }

  const pageRaw = typeof query.page === 'string' ? query.page : String(query.page ?? '0')
  const hitsPerPageRaw =
    typeof query.hitsPerPage === 'string' ? query.hitsPerPage : String(query.hitsPerPage ?? '24')
  const requestedPage = Number.parseInt(pageRaw, 10)
  const requestedHitsPerPage = Number.parseInt(hitsPerPageRaw, 10)
  const pageNumber = Number.isFinite(requestedPage) && requestedPage >= 0 ? requestedPage : 0
  const hitsPerPageNumber =
    Number.isFinite(requestedHitsPerPage) && requestedHitsPerPage > 0 ? requestedHitsPerPage : 24
  const categories = asArray(query.category).map((value) => value.trim()).filter(Boolean)
  const sizes = asArray(query.size).map((value) => value.trim()).filter(Boolean)
  const colors = asArray(query.color).map((value) => value.trim()).filter(Boolean)
  const materials = asArray(query.material).map((value) => value.trim()).filter(Boolean)
  const categoryField = categories.length ? 'category_id' : ''
  const priceMin = typeof query.priceMin === 'string' ? query.priceMin : null
  const priceMax = typeof query.priceMax === 'string' ? query.priceMax : null
  const skipVendor = query.skipVendor === 'true'
  const vendorOverride = typeof query.vendor === 'string' ? query.vendor.trim() : ''
  const vendorId = skipVendor ? '' : (vendorOverride ? vendorOverride : await getSelectedVendor(event))
  const normalizedVendor = vendorId.trim()
  const normalizedVendorLower = normalizedVendor.toLowerCase()

  const url = new URL(SEARCH_ENDPOINT)
  url.searchParams.set('index', SEARCH_INDEX)
  url.searchParams.set('text', text)
  url.searchParams.set('page', String(pageNumber))
  url.searchParams.set('hitsPerPage', String(hitsPerPageNumber))

  if (categoryField && categories.length) {
    appendListFilter(url, categoryField, categories)
  }
  appendListFilter(url, 'size', sizes)
  appendListFilter(url, 'color', colors)
  appendListFilter(url, 'material', materials)

  if (priceMin !== null || priceMax !== null) {
    if (priceMin !== null) {
      url.searchParams.append('filters[price][0][operator]', '>')
      url.searchParams.append('filters[price][0][value]', priceMin)
    }
    if (priceMax !== null) {
      const maxIndex = priceMin !== null ? 1 : 0
      url.searchParams.append(`filters[price][${maxIndex}][operator]`, '<')
      url.searchParams.append(`filters[price][${maxIndex}][value]`, priceMax)
    }
  }

  const upstreamUrl = url.toString()
  console.log('[Search] Fetching AB Tasty search', {
    endpoint: upstreamUrl,
    text,
    vendor: normalizedVendor || null,
    sizes,
    colors,
    materials,
    categories,
    priceMin: priceMin ?? null,
    priceMax: priceMax ?? null
  })

  try {
    const response = await fetch(upstreamUrl)
    if (!response.ok) {
      const bodyText = await response.text()
      console.error('[ABTastySearch] upstream error', {
        status: response.status,
        body: bodyText
      })
      setResponseStatus(event, response.status, 'Upstream AB Tasty search error')
      return {
        error: true,
        statusCode: response.status,
        statusMessage: 'Upstream AB Tasty search error',
        url: upstreamUrl,
        body: bodyText
      }
    }

    const contentType = response.headers.get('content-type') || ''
    if (!contentType.includes('application/json')) {
      const bodyText = await response.text()
      console.error('[ABTastySearch] unexpected content type', {
        contentType,
        body: bodyText
      })
      setResponseStatus(event, 502, 'Unexpected AB Tasty response')
      return {
        error: true,
        statusCode: 502,
        statusMessage: 'Unexpected AB Tasty response',
        url: upstreamUrl,
        body: bodyText
      }
    }

    const payload = await response.json()

    if (normalizedVendor && Array.isArray(payload?.hits)) {
      payload.hits = payload.hits.filter((hit: unknown) => {
        if (!hit || typeof hit !== 'object') return false
        const record = hit as Record<string, unknown>
        const vendorValue = extractVendorFromHit(record)
        return vendorValue.trim().toLowerCase() === normalizedVendorLower
      })
    }

    const hitCount = Array.isArray(payload?.hits) ? payload.hits.length : 0
    console.log('[Search] AB Tasty search response', {
      endpoint: upstreamUrl,
      hits: hitCount
    })

    if (normalizedVendor && hitCount === 0) {
      const config = useRuntimeConfig()
      const baseRaw = config.public?.productsApiBase || config.public?.apiBase || 'https://demo.live-server1.com/store-api'
      const base = String(baseRaw).replace(/\/+$/, '')

      type RemotePagedResponse = RemoteResponse & { next_cursor?: string; nextCursor?: string }
      try {
        const remote = await fetchUpstreamJson<RemotePagedResponse>(
          base,
          `vendors/${encodeURIComponent(normalizedVendor)}/products`,
          {
            params: {
              limit: Number.isFinite(requestedHitsPerPage) && requestedHitsPerPage > 0 ? requestedHitsPerPage : 24,
              ...(text !== '*' ? { q: text } : {}),
              ...(categories.length ? { categoryId: categories[0] } : {}),
              includeRaw: 'true'
            }
          }
        )

        const items = (remote?.data ?? remote?.products ?? []).map(normalizeRemoteProduct)
        const hits = items.map((product) => ({
          id: String(product.id),
          name: product.name,
          img_link: product.image,
          link: product.link || `/products/${encodeURIComponent(String(product.id))}`,
          price: product.price,
          price_before_discount: product.price_before_discount ?? null,
          discountPercentage: product.discountPercentage ?? null,
          sku: product.sku ?? null,
          size: product.sizes ?? [],
          colors: extractColors(product.description, ...(product.highlights ?? [])),
          materials: extractMaterials(product.description, ...(product.highlights ?? [])),
          brand: product.brand ?? null,
          vendor: product.vendor ?? normalizedVendor,
          category_id: product.category ?? null,
          categories_ids: product.categoryIds ?? []
        }))

        const filteredHits = hits.filter((hit) => {
          const hitSizes = Array.isArray(hit.size) ? hit.size : []
          const hitColors = Array.isArray(hit.colors) ? hit.colors : []
          const hitMaterials = Array.isArray(hit.materials) ? hit.materials : []
          const hitCategories = [
            ...(Array.isArray(hit.categories_ids) ? hit.categories_ids : []),
            ...(typeof hit.category_id === 'string' ? [hit.category_id] : [])
          ]
          const priceValue = typeof hit.price === 'number'
            ? hit.price
            : typeof hit.price === 'string'
              ? Number.parseFloat(hit.price)
              : Number.NaN
          const matchesPriceMin = priceMin === null || (Number.isFinite(priceValue) && priceValue > Number.parseFloat(priceMin))
          const matchesPriceMax = priceMax === null || (Number.isFinite(priceValue) && priceValue < Number.parseFloat(priceMax))

          return matchesSelectedValues(hitSizes, sizes)
            && matchesSelectedValues(hitColors, colors)
            && matchesSelectedValues(hitMaterials, materials)
            && matchesSelectedValues(hitCategories, categories)
            && matchesPriceMin
            && matchesPriceMax
        })

        return {
          hits: filteredHits,
          totalPages: filteredHits.length > 0 && (remote?.nextCursor ?? remote?.next_cursor) ? requestedPage + 2 : requestedPage + 1,
          totalHits: filteredHits.length,
          hitsPerPage: Number.isFinite(requestedHitsPerPage) && requestedHitsPerPage > 0 ? requestedHitsPerPage : 24,
          page: Number.isFinite(requestedPage) && requestedPage >= 0 ? requestedPage : 0
        }
      } catch (fallbackError) {
        console.error('[ABTastySearch] vendor fallback failed', fallbackError)
      }
    }

    return payload
  } catch (error) {
    console.error('[ABTastySearch] request failed', error)
    setResponseStatus(event, 502, 'Failed to load AB Tasty search results')
    return {
      error: true,
      statusCode: 502,
      statusMessage: 'Failed to load AB Tasty search results',
      url: upstreamUrl,
      body: error instanceof Error ? error.message : String(error)
    }
  }
})
