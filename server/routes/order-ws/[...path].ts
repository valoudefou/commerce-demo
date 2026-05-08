import { WebSocket as WsClient } from 'ws'

const upstreams = new WeakMap<object, WsClient>()

export default defineWebSocketHandler({
  open(peer) {
    const raw = peer.request?.url ?? ''
    const pathname = raw.startsWith('http') ? new URL(raw).pathname : raw
    const suffix = pathname.replace(/^\/order-ws/, '') || '/orders'
    const upstream = new WsClient(`ws://127.0.0.1:3003/ws${suffix}`)
    upstreams.set(peer, upstream)

    upstream.on('message', (data: Buffer | string) => {
      peer.send(Buffer.isBuffer(data) ? data : String(data))
    })

    upstream.on('close', (code: number, reason: Buffer) => {
      peer.close(code, reason.toString())
    })

    upstream.on('error', () => {
      peer.close(1011, 'Upstream connection failed')
    })
  },

  message(peer, message) {
    const upstream = upstreams.get(peer)
    if (upstream?.readyState === WsClient.OPEN) {
      upstream.send(message.text())
    }
  },

  close(peer, details) {
    const upstream = upstreams.get(peer)
    if (upstream && upstream.readyState < 2) {
      upstream.close(details?.code ?? 1000, details?.reason)
    }
    upstreams.delete(peer)
  },

  error(peer) {
    const upstream = upstreams.get(peer)
    if (upstream && upstream.readyState < 2) {
      upstream.close(1011, 'Client error')
    }
  }
})
