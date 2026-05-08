import { WebSocket as WsClient } from 'ws'

export default defineWebSocketHandler({
  open(peer) {
    const suffix = (peer.request?.url ?? '').replace(/^\/order-ws/, '') || '/orders'
    const upstream = new WsClient(`ws://127.0.0.1:3003/ws${suffix}`)
    peer.ctx.upstream = upstream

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
    const upstream = peer.ctx.upstream as WsClient
    if (upstream?.readyState === WsClient.OPEN) {
      upstream.send(message.rawData ?? message.text())
    }
  },

  close(peer, details) {
    const upstream = peer.ctx.upstream as WsClient
    if (upstream && upstream.readyState < 2) {
      upstream.close(details?.code ?? 1000, details?.reason)
    }
  },

  error(peer) {
    const upstream = peer.ctx.upstream as WsClient
    if (upstream && upstream.readyState < 2) {
      upstream.close(1011, 'Client error')
    }
  }
})
