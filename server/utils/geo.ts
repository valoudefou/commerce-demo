import type { H3Event } from 'h3'
import { getCookie, getHeader, getQuery, setCookie } from 'h3'

import {
  STOREFRONT_COUNTRY_COOKIE,
  countryFromAcceptLanguage,
  countryFromQueryValue,
  normalizeCountry
} from '@/utils/geoCountry'

export type CountrySource = 'query' | 'cookie' | 'header' | 'language' | 'none'

export type ResolvedCountry = {
  country: string
  source: CountrySource
}

const GEO_HEADERS = [
  'cf-ipcountry',
  'x-vercel-ip-country',
  'x-country-code',
  'cloudfront-viewer-country'
]

const persistCountryCookie = (event: H3Event, country: string) => {
  setCookie(event, STOREFRONT_COUNTRY_COOKIE, country, {
    path: '/',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 365
  })
}

const countryFromHeaders = (event: H3Event): string => {
  for (const header of GEO_HEADERS) {
    const code = normalizeCountry(getHeader(event, header))
    if (code) return code
  }
  return ''
}

export function resolveRequestCountry(event: H3Event): ResolvedCountry {
  const query = getQuery(event)
  const fromQuery = countryFromQueryValue(query.country)
  if (fromQuery) {
    persistCountryCookie(event, fromQuery)
    return { country: fromQuery, source: 'query' }
  }

  const fromCookie = normalizeCountry(getCookie(event, STOREFRONT_COUNTRY_COOKIE))
  if (fromCookie) {
    return { country: fromCookie, source: 'cookie' }
  }

  const fromHeader = countryFromHeaders(event)
  if (fromHeader) {
    return { country: fromHeader, source: 'header' }
  }

  const fromLanguage = countryFromAcceptLanguage(getHeader(event, 'accept-language'))
  if (fromLanguage) {
    return { country: fromLanguage, source: 'language' }
  }

  return { country: '', source: 'none' }
}
