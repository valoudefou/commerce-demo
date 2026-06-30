import { getConfidence } from '@/server/utils/confidence'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const query = getQuery(event)
  const visitorId = String(query.visitorId || '')

  const confidence = getConfidence(config.confidence.clientSecret)
  const ctx = confidence.withContext({ targeting_key: visitorId })

  const enabled = await ctx.getFlag('homepage-banner.enabled', false)
  const message = await ctx.getFlag('homepage-banner.message', '')
  const valentinesRedesign = await ctx.getFlag('valentines-day-redesign.enabled', false)

  return {
    visitorId,
    flags: {
      'homepage-banner': { enabled, message },
      'valentines-day-redesign': { enabled: valentinesRedesign }
    }
  }
})
