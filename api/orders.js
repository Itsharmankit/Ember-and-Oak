// Vercel function mirroring POST /api/orders in server.js. Orders are priced from data.js, never from the client.
import { randomUUID } from 'node:crypto'
import { priceOrder } from '../data.js'
export default {
  async fetch(request) {
    if (request.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405 })
    if (Number(request.headers.get('content-length')) > 10240) return Response.json({ error: 'Body too large' }, { status: 413 })
    try {
      const body = await request.json()
      const order = { id: randomUUID().slice(0, 8).toUpperCase(), ...priceOrder(body?.items), at: new Date().toISOString() }
      return Response.json({ ...order, readyIn: 8 + order.lines.length * 2 }, { status: 201 })
    } catch (e) {
      return Response.json({ error: e.message }, { status: 400 })
    }
  },
}
