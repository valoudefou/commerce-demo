export default defineEventHandler(async () => {
  const config = useRuntimeConfig()
  const base = String(config.receiptApiBase || config.public.receiptApiBase || '').trim()

  if (!base) {
    return { downloadButton: 'Download invoice' }
  }

  try {
    const upstreamUrl = new URL('copy', base.endsWith('/') ? base : `${base}/`).toString()
    return await $fetch<{ downloadButton: string }>(upstreamUrl, { method: 'GET' })
  } catch {
    return { downloadButton: 'Download invoice' }
  }
})
