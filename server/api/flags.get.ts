import { getConfidence } from '@/server/utils/confidence'
import { resolveRequestCountry } from '@/server/utils/geo'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const query = getQuery(event)
  const visitorId = String(query.visitorId || '')
  const pageUrl = String(query.pageUrl || '')
  const { country, source: countrySource } = resolveRequestCountry(event)

  const confidence = getConfidence({
    secret: config.confidence.clientSecret,
    region: config.confidence.region,
    resolveBaseUrl: config.confidence.resolveBaseUrl
  })
  const ctx = confidence.withContext({
    targeting_key: visitorId,
    visitor_id: visitorId,
    page_url: pageUrl,
    ...(country ? { country } : {})
  })

  const enabled = await ctx.getFlag('homepage-banner.enabled', false)
  const message = await ctx.getFlag('homepage-banner.message', '')
  const valentinesRedesign = await ctx.getFlag('valentines-day-redesign.enabled', false)
  const stickyCheckoutButton = await ctx.getFlag('sticky-checkout-button.enabled', false)

  return {
    visitorId,
    country,
    countrySource,
    flags: {
      'homepage-banner': { enabled, message },
      'valentines-day-redesign': { enabled: valentinesRedesign },
      'sticky-checkout-button': { enabled: stickyCheckoutButton }
    }
  }
})
