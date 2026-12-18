import { computed } from 'vue'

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
  flags: {
    'homepage-banner'?: HomepageBannerFlag
    'valentines-day-redesign'?: ValentinesDayRedesignFlag
    'sticky-checkout-button'?: { enabled: boolean }
  }
}

export const useConfidenceFlags = (visitorId: VisitorIdSource) => {
  const id = computed(() => (typeof visitorId === 'string' ? visitorId : visitorId.value))
  const route = useRoute()

  const { data, error, refresh, status } = useAsyncData(
    `confidence-flags-${id.value}`,
    () => $fetch<ConfidenceFlagsResponse>('/api/flags', {
      query: { visitorId: id.value, pageUrl: route.fullPath }
    }),
    { watch: [id, () => route.fullPath] }
  )

  return { data, error, refresh, status }
}
