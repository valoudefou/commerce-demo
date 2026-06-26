import { getConfidence } from '@/server/utils/confidence'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const query = getQuery(event)
  const visitorId = String(query.visitorId || '')

  const confidence = getConfidence(config.confidence.clientSecret)
  const ctx = confidence.withContext({ targeting_key: visitorId })

  const homepageBannerEnabled = await ctx.getValue('homepage-banner.enable', false)

  return { visitorId, flags: { 'homepage-banner.enable': homepageBannerEnabled } }
})
