import { createError, useRuntimeConfig } from '#imports'
import { getQuery, setHeader, setResponseStatus } from 'h3'
import type { H3Event } from 'h3'
import { findProductById } from '@/server/utils/products'
import { getSelectedVendor } from '@/server/utils/vendors'
import type { Product } from '@/types/product'

const SITE_ID = 1031
const RESOLVE_URL = (siteId: number, categoryId: string) =>
  `https://uc-info.eu.abtasty.com/v1/reco/${siteId}/merch/category_id/${encodeURIComponent(categoryId)}`
const ITEMS_URL = (siteId: number, merchId: string) =>
  `https://uc-info.eu.abtasty.com/v1/reco/${siteId}/merch/${encodeURIComponent(merchId)}`

const DEFAULT_CATEGORY_ID = 'Shoes'

type MerchItem = { id?: string | number }
type ResolveResponse = { uuid: string | null }
type ItemsResponse = {
  name?: string
  items?: MerchItem[]
  total_items?: number
  total_pages?: number
  current_page?: number
  limit?: number
  has_next?: boolean
}

type SearchHit = {
  id: string
  name?: string
  img_link?: string
  link?: string
  price?: number | string | null
  price_before_discount?: number | string | null
  discountPercentage?: number | string | null
  sku?: string | null
  size?: string[]
  brand?: string | null
  vendor?: string | null
  category_id?: string | null
  categories_ids?: string[] | null
  description?: string | null
}

const toSearchHit = (product: Product, fallbackId: string): SearchHit => {
  const record = product as unknown as Record<string, unknown>
  const id = String(record.id ?? fallbackId)
  const link = (record.link as string)
    ?? (record.detailUrl as string)
    ?? `/products/${encodeURIComponent(id)}`
  const image = (record.image as string)
    ?? (record.img_link as string)
    ?? (record.thumbnail as string)
    ?? ''
  const sizes = Array.isArray(record.sizes) ? (record.sizes as string[])
    : Array.isArray(record.size) ? (record.size as string[])
    : []
  const categoryIds = Array.isArray(record.categoryIds) ? (record.categoryIds as string[])
    : Array.isArray(record.categories_ids) ? (record.categories_ids as string[])
    : []
  return {
    id,
    name: (record.name as string) ?? (record.title as string) ?? '',
    img_link: image,
    link,
    price: (record.price as number | string | null) ?? null,
    price_before_discount: (record.price_before_discount as number | string | null)
      ?? (record.beforePrice as number | string | null)
      ?? null,
    discountPercentage: (record.discountPercentage as number | string | null) ?? null,
    sku: (record.sku as string | null) ?? null,
    size: sizes,
    brand: (record.brand as string | null) ?? null,
    vendor: (record.vendor as string | null) ?? null,
    category_id: (record.category as string | null) ?? (record.category_id as string | null) ?? null,
    categories_ids: categoryIds,
    description: (record.description as string | null) ?? null
  }
}

const fetchMerch = async <T>(url: string, jwt: string): Promise<{ status: number; body: T | string }> => {
  const r = await fetch(url, { headers: { Authorization: `Bearer ${jwt}`, Accept: 'application/json' } })
  const ct = r.headers.get('content-type') || ''
  if (!ct.includes('application/json')) {
    return { status: r.status, body: await r.text() }
  }
  return { status: r.status, body: (await r.json()) as T }
}

const resolveMerchId = async (siteId: number, categoryId: string, jwt: string): Promise<string | null> => {
  const url = RESOLVE_URL(siteId, categoryId)
  const { status, body } = await fetchMerch<ResolveResponse>(url, jwt)
  if (status !== 200 || typeof body !== 'object' || body === null) {
    console.error('[ABTastyMerch] resolve failed', { url, status, body })
    return null
  }
  return (body as ResolveResponse).uuid ?? null
}

const resolveVendor = async (event: H3Event, skip: boolean, override: string): Promise<string> => {
  if (skip) return ''
  if (override) return override
  return await getSelectedVendor(event)
}

export default defineEventHandler(async (event) => {
  setHeader(event, 'cache-control', 'private, no-store, max-age=0')
  setHeader(event, 'pragma', 'no-cache')
  setHeader(event, 'expires', '0')

  const config = useRuntimeConfig()
  const jwt = config.recommendations?.apiKey
  if (!jwt) {
    throw createError({
      statusCode: 500,
      statusMessage: 'AB Tasty merchandising credentials are missing (recommendations.apiKey).'
    })
  }

  const query = getQuery(event)
  const categoryId = (typeof query.category_id === 'string' && query.category_id.trim())
    || DEFAULT_CATEGORY_ID
  const limitRaw = Number.parseInt(String(query.limit ?? '48'), 10)
  const limit = Number.isFinite(limitRaw) && limitRaw > 0 ? Math.min(limitRaw, 100) : 48
  const pageRaw = Number.parseInt(String(query.page ?? '0'), 10)
  const page = Number.isFinite(pageRaw) && pageRaw >= 0 ? pageRaw : 0
  const skipVendor = query.skipVendor === 'true'
  const vendorOverride = typeof query.vendor === 'string' ? query.vendor.trim() : ''
  const vendor = await resolveVendor(event, skipVendor, vendorOverride)

  // ── 1. Resolve UUID from category_id ────────────────────────────────────────
  const merchId = await resolveMerchId(SITE_ID, categoryId, jwt)
  if (!merchId) {
    console.warn('[ABTastyMerch] no strategy linked to category_id', { categoryId })
    return {
      hits: [],
      totalPages: 0,
      totalHits: 0,
      hitsPerPage: limit,
      page,
      strategy: null,
      categoryId
    }
  }

  // ── 2. Fetch merch items ────────────────────────────────────────────────────
  const itemsUrl = new URL(ITEMS_URL(SITE_ID, merchId))
  itemsUrl.searchParams.set('limit', String(limit))
  itemsUrl.searchParams.set('page', String(page + 1)) // merch is 1-indexed, search-api was 0-indexed

  const { status, body } = await fetchMerch<ItemsResponse>(itemsUrl.toString(), jwt)
  if (status !== 200 || typeof body !== 'object' || body === null) {
    console.error('[ABTastyMerch] items fetch failed', { url: itemsUrl.toString(), status, body })
    setResponseStatus(event, 502, 'AB Tasty merchandising error')
    return {
      error: true,
      statusCode: 502,
      statusMessage: 'AB Tasty merchandising error',
      url: itemsUrl.toString(),
      body: typeof body === 'string' ? body : JSON.stringify(body)
    }
  }

  const payload = body as ItemsResponse
  const rawItems = Array.isArray(payload.items) ? payload.items : []
  const ids = rawItems
    .map((i) => (i?.id == null ? '' : String(i.id).trim()))
    .filter((s) => s.length > 0)

  console.log('[ABTastyMerch] resolved', {
    categoryId,
    strategy: payload.name ?? null,
    merchId,
    requested: limit,
    received: ids.length,
    total_items: payload.total_items
  })

  // ── 3. Enrich each id against local catalog ────────────────────────────────
  const enriched = await Promise.all(
    ids.map(async (id) => {
      try {
        const product = await findProductById(id, event)
        if (!product) return null
        return toSearchHit(product, id)
      } catch (err) {
        console.warn('[ABTastyMerch] findProductById failed', { id, err: err instanceof Error ? err.message : err })
        return null
      }
    })
  )
  let hits = enriched.filter((h): h is SearchHit => h !== null)

  // ── 4. Optional vendor filter ──────────────────────────────────────────────
  if (vendor) {
    const wanted = vendor.toLowerCase()
    hits = hits.filter((h) => {
      const v = (h.vendor || '').toLowerCase().trim()
      return v === wanted
    })
  }

  const totalItems = typeof payload.total_items === 'number' ? payload.total_items : hits.length
  const totalPages = typeof payload.total_pages === 'number' ? payload.total_pages : 1

  return {
    hits,
    totalHits: totalItems,
    totalPages,
    hitsPerPage: limit,
    page,
    strategy: payload.name ?? null,
    categoryId,
    merchId
  }
})
