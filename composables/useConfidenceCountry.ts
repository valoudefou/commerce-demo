import { computed } from 'vue'

import {
  CONFIDENCE_COUNTRY_COOKIE,
  countryFromAcceptLanguage,
  countryFromQueryValue
} from '@/utils/geoCountry'

export const useConfidenceCountry = () => {
  const route = useRoute()
  const requestHeaders = import.meta.server ? useRequestHeaders(['accept-language']) : {}

  const cookie = useCookie<string | null>(CONFIDENCE_COUNTRY_COOKIE, {
    path: '/',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 365
  })

  const queryCountry = computed(() => countryFromQueryValue(route.query.country))

  if (queryCountry.value && cookie.value !== queryCountry.value) {
    cookie.value = queryCountry.value
  }

  const country = computed(() => {
    if (queryCountry.value) return queryCountry.value
    if (cookie.value) return cookie.value
    if (import.meta.server) {
      return countryFromAcceptLanguage(requestHeaders['accept-language'])
    }
    return countryFromAcceptLanguage(navigator.language)
  })

  return { country }
}
