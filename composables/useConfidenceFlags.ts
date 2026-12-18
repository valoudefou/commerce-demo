import { computed } from 'vue'

import { useConfidenceCountry } from '@/composables/useConfidenceCountry'
import { countryFromQueryValue } from '@/utils/geoCountry'

type VisitorIdSource = string | { readonly value: string }

export interface HomepageBannerFlag {
  enabled: boolean
  message: string
}

export interface ValentinesDayRedesignFlag {
  enabled: boolean
}

export interface ConfidenceFlagsResponse {
  visitorId: string
  country?: string
  countrySource?: 'query' | 'cookie' | 'header' | 'language' | 'none'
  flags: {
    'homepage-banner'?: HomepageBannerFlag
    'valentines-day-redesign'?: ValentinesDayRedesignFlag
    'sticky-checkout-button'?: { enabled: boolean }
  }
}

export const useConfidenceFlags = (visitorId: VisitorIdSource) => {
  const id = computed(() => (typeof visitorId === 'string' ? visitorId : visitorId.value))
  const route = useRoute()
  const { country } = useConfidenceCountry()
  const queryCountry = computed(() => countryFromQueryValue(route.query.country))

  const { data, error, refresh, status } = useAsyncData(
    `confidence-flags-${id.value}`,
    () => $fetch<ConfidenceFlagsResponse>('/api/flags', {
      query: {
        visitorId: id.value,
        pageUrl: route.fullPath,
        ...(queryCountry.value ? { country: queryCountry.value } : {})
      }
    }),
    { watch: [id, country, queryCountry, () => route.fullPath] }
  )

  return { data, error, refresh, status }
}
