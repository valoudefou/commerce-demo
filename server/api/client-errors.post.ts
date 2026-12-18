import { appendFile, mkdir } from 'node:fs/promises'
import { dirname } from 'node:path'
import { readBody, getRequestIP } from 'h3'

const LOG_PATH = '/opt/demo/logs/client.log'

const VALID_EVENTS = new Set(['js_error', 'web_vital'])

let dirEnsured = false
async function ensureLogDir() {
  if (dirEnsured) return
  await mkdir(dirname(LOG_PATH), { recursive: true })
  dirEnsured = true
}

export default defineEventHandler(async (event) => {
  let body: Record<string, unknown>
  try {
    body = (await readBody<Record<string, unknown>>(event)) ?? {}
  } catch {
    setResponseStatus(event, 400)
    return
  }

  const {
    event: evtName, page, message, stack, source,
    name, value, rating, navigation_type,
    session, ua, referrer,
  } = body as Record<string, unknown>

  if (typeof evtName !== 'string' || !VALID_EVENTS.has(evtName)) {
    setResponseStatus(event, 400)
    return
  }

  const line = JSON.stringify({
    ts: new Date().toISOString(),
    event: evtName,
    page: typeof page === 'string' ? page : null,
    session: typeof session === 'string' ? session.slice(0, 36) : null,
    message: typeof message === 'string' ? message.slice(0, 300) : null,
    stack: typeof stack === 'string' ? stack.slice(0, 600) : null,
    source: typeof source === 'string' ? source.slice(0, 200) : null,
    name: typeof name === 'string' ? name.slice(0, 40) : null,
    value: typeof value === 'number' ? value : null,
    rating: typeof rating === 'string' ? rating.slice(0, 30) : null,
    navigation_type: typeof navigation_type === 'string' ? navigation_type.slice(0, 30) : null,
    ua: typeof ua === 'string' ? ua.slice(0, 200) : null,
    referrer: typeof referrer === 'string' ? referrer.slice(0, 200) : null,
    ip: getRequestIP(event, { xForwardedFor: true }) ?? null,
  }) + '\n'

  try {
    await ensureLogDir()
    await appendFile(LOG_PATH, line)
  } catch {
    // non-critical
  }

  setResponseStatus(event, 204)
})
