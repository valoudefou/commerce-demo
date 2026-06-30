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
  }
}

export const useConfidenceFlags = (visitorId: VisitorIdSource) => {
  const id = computed(() => (typeof visitorId === 'string' ? visitorId : visitorId.value))

  const { data, error, refresh, status } = useAsyncData(
    `confidence-flags-${id.value}`,
    () => $fetch<ConfidenceFlagsResponse>('/api/flags', { query: { visitorId: id.value } }),
    { watch: [id] }
  )

  return { data, error, refresh, status }
}
