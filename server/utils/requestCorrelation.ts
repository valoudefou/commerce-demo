import { getRequestHeader } from 'h3'
import type { H3Event } from 'h3'

export function getCommerceRequestId(event?: H3Event) {
  const value = event && getRequestHeader(event, 'x-request-id')
  return value && /^[a-f0-9]{32}$/.test(value) ? value : undefined
}
