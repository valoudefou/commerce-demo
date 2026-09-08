import { Confidence } from '@spotify-confidence/sdk'

type ConfidenceRegion = 'eu' | 'us'

type ConfidenceOptions = {
  secret: string
  region?: string
  resolveBaseUrl?: string
}

let _instance: ReturnType<typeof Confidence.create> | null = null
let _instanceKey = ''

const normalizeRegion = (value?: string): ConfidenceRegion => {
  return value?.trim().toLowerCase() === 'us' ? 'us' : 'eu'
}

export function getConfidence({ secret, region, resolveBaseUrl }: ConfidenceOptions) {
  const normalizedRegion = normalizeRegion(region)
  const normalizedResolveBaseUrl = resolveBaseUrl?.trim() || ''
  const instanceKey = `${secret}:${normalizedRegion}:${normalizedResolveBaseUrl}`

  if (!_instance || _instanceKey !== instanceKey) {
    _instance = Confidence.create({
      clientSecret: secret,
      region: normalizedRegion,
      environment: 'backend',
      timeout: 1000,
      ...(normalizedResolveBaseUrl ? { resolveBaseUrl: normalizedResolveBaseUrl } : {})
    })
    _instanceKey = instanceKey
  }

  return _instance
}
