import { onLCP, onINP, onCLS, onFCP, onTTFB } from 'web-vitals'

function getSession(): string {
  let s = sessionStorage.getItem('demo_sid')
  if (!s) {
    s = crypto.randomUUID()
    sessionStorage.setItem('demo_sid', s)
  }
  return s
}

function send(payload: Record<string, unknown>) {
  try {
    const body = JSON.stringify({
      ...payload,
      session: getSession(),
      ua: navigator.userAgent.slice(0, 200),
      referrer: document.referrer.slice(0, 200) || null,
    })
    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/client-errors', new Blob([body], { type: 'application/json' }))
    } else {
      fetch('/api/client-errors', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body,
        keepalive: true,
      }).catch(() => {})
    }
  } catch { /* silent */ }
}

export default defineNuxtPlugin(() => {
  const route = useRoute()
  const currentPage = () => route.fullPath || '/'

  window.addEventListener('error', (e) => {
    if (e.target instanceof Element && e.target !== (window as unknown as Element)) {
      const tag = e.target.tagName.toLowerCase()
      const url = (e.target as HTMLImageElement).src ?? (e.target as HTMLLinkElement).href ?? ''
      send({
        event: 'js_error',
        page: currentPage(),
        message: `[resource] failed to load <${tag}> ${String(url).slice(0, 200)}`,
        source: 'resource',
      })
      return
    }
    const error = e.error
    send({
      event: 'js_error',
      page: currentPage(),
      message: (error?.message ?? String(e.message ?? 'error')).slice(0, 300),
      stack: error?.stack ? String(error.stack).slice(0, 600) : null,
      source: 'window.error',
    })
  }, true)

  window.addEventListener('unhandledrejection', (e) => {
    const err = e.reason instanceof Error ? e.reason : null
    send({
      event: 'js_error',
      page: currentPage(),
      message: (err?.message ?? String(e.reason ?? 'unhandled rejection')).slice(0, 300),
      stack: err?.stack ? String(err.stack).slice(0, 600) : null,
      source: 'unhandledrejection',
    })
  })

  const reportVital = (m: { name: string; value: number; rating?: string; navigationType?: string }) => {
    send({
      event: 'web_vital',
      page: currentPage(),
      name: m.name,
      value: Math.round(m.value * 1000) / 1000,
      rating: m.rating,
      navigation_type: m.navigationType,
    })
  }

  onLCP(reportVital)
  onINP(reportVital)
  onCLS(reportVital)
  onFCP(reportVital)
  onTTFB(reportVital)
})
