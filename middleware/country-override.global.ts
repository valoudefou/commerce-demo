import { CONFIDENCE_COUNTRY_COOKIE, countryFromQueryValue } from '@/utils/geoCountry'

export default defineNuxtRouteMiddleware((to) => {
  const country = countryFromQueryValue(to.query.country)
  if (!country) return

  const cookie = useCookie<string | null>(CONFIDENCE_COUNTRY_COOKIE, {
    path: '/',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 365
  })

  if (cookie.value !== country) {
    cookie.value = country
  }
})
