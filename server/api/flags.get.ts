import { getConfidence } from '@/server/utils/confidence'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const query = getQuery(event)
  const visitorId = String(query.visitorId || '')

  const confidence = getConfidence(config.confidence.clientSecret)
  const ctx = confidence.withContext({ targeting_key: visitorId })

  return { visitorId, flags: ctx.getContext() }
})
