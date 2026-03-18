import { readBody, setCookie } from 'h3'

import { SITE_CURRENCY_COOKIE, SITE_DEFAULT_CURRENCY, SITE_SUPPORTED_CURRENCIES } from '@/composables/useSiteCurrency'
import { fetchVendors, VENDOR_COOKIE_NAME } from '@/server/utils/vendors'

type SelectBody = {
  vendor?: string
  currency?: string
}

export default defineEventHandler(async (event) => {
  const body = await readBody<SelectBody>(event)
  const vendorId = body?.vendor ? String(body.vendor).trim() : ''
  const vendorIdLower = vendorId.toLowerCase()
  const currency = body?.currency ? String(body.currency).trim().toUpperCase() : ''

  const vendors = await fetchVendors({ fresh: true })
  const match =
    vendors.find((vendor) => vendor.id === vendorId)
    || vendors.find((vendor) => vendor.name === vendorId)
    || vendors.find((vendor) => vendor.id.toLowerCase() === vendorIdLower)
    || vendors.find((vendor) => vendor.name.toLowerCase() === vendorIdLower)

  if (!vendorId || !match) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid vendor',
      data: { ok: false, error: 'invalid_vendor' }
    })
  }

  const canonicalId = match.id
  const canonicalCurrency = SITE_SUPPORTED_CURRENCIES.includes(currency) ? currency : SITE_DEFAULT_CURRENCY

  setCookie(event, VENDOR_COOKIE_NAME, canonicalId, {
    path: '/',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 365
  })

  setCookie(event, SITE_CURRENCY_COOKIE, canonicalCurrency, {
    path: '/',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 365
  })

  return { ok: true, vendor: canonicalId, currency: canonicalCurrency }
})
