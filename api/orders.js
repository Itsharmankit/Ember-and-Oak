// Vercel function mirroring POST /api/orders in server.js. Orders are priced from data.js, never from the client.
import { makeOrder } from '../data.js'
export default {
  async fetch(request) {
    if (request.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405 })
    if (Number(request.headers.get('content-length')) > 10240) return Response.json({ error: 'Body too large' }, { status: 413 })
    try {
      // shortcut: the order is confirmed but not stored or sent to a café; add a database or email before taking real orders.
      return Response.json(makeOrder(await request.json()), { status: 201 })
    } catch (e) {
      return Response.json({ error: e.message }, { status: 400 })
    }
  },
}
