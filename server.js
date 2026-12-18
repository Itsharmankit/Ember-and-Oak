import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { randomUUID } from 'node:crypto'
import { menu, locations, priceOrder } from './data.js'

const dir = path.dirname(fileURLToPath(import.meta.url))
const prod = process.env.NODE_ENV === 'production'
const app = express()
app.use(express.json({ limit: '10kb' }))

app.get('/api/menu', (req, res) => res.json(menu))
app.get('/api/locations', (req, res) => res.json(locations))

// shortcut: orders live in memory and vanish on restart; add a database before taking real orders.
const orders = []
app.post('/api/orders', (req, res) => {
  try {
    const order = { id: randomUUID().slice(0, 8).toUpperCase(), ...priceOrder(req.body?.items), at: new Date().toISOString() }
    orders.push(order)
    res.status(201).json({ ...order, readyIn: 8 + order.lines.length * 2 })
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

if (prod) {
  app.use(express.static(path.join(dir, 'dist')))
  app.use((req, res) => res.sendFile(path.join(dir, 'dist', 'index.html')))
} else {
  const { createServer } = await import('vite')
  const vite = await createServer({ root: dir, server: { middlewareMode: true }, appType: 'spa' })
  app.use(vite.middlewares)
}

const port = Number(process.env.PORT) || 5173
app.listen(port, () => console.log(`Ember & Oak running at http://localhost:${port}`))
