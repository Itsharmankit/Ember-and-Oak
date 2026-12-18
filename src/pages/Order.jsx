import { lazy, Suspense, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { money, useShop, ease } from '../App'

const CoffeeScene = lazy(() => import('../components/CoffeeScene'))
const bob = (delay) => ({ animate: { y: [0, -14, 0] }, transition: { duration: 4, delay, repeat: Infinity, ease: 'easeInOut' } })

export default function Order() {
  const { menu, cart, add, setQty, clear } = useShop()
  const [status, setStatus] = useState({ state: 'idle' })
  const lines = Object.entries(cart).map(([id, qty]) => ({ ...menu.find(m => m.id === id), qty })).filter(l => l.name)
  const total = lines.reduce((s, l) => s + l.price * l.qty, 0)
  const pairs = menu.filter(m => !cart[m.id]).slice(0, 4)

  async function place() {
    setStatus({ state: 'sending' })
    try {
      const r = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: lines.map(({ id, qty }) => ({ id, qty })) }) })
      const body = await r.json()
      if (!r.ok) throw new Error(body.error || 'Order failed')
      clear()
      setStatus({ state: 'done', order: body })
    } catch (e) {
      setStatus({ state: 'error', error: e.message })
    }
  }

  if (status.state === 'done') {
    const o = status.order
    return (
      <section className="page-head confirm">
        <motion.div className="container" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>
          <h1>Brewing now.</h1>
          <p className="lead">Order {o.id}, <span className="num">{money(o.total)}</span>. Ready for pickup at Pearl District in about {o.readyIn} minutes.</p>
          <Link className="btn" to="/menu">Order something else</Link>
        </motion.div>
      </section>
    )
  }

  return (
    <>
      <section className="page-head order-head">
        <div className="beans-layer" aria-hidden="true"><Suspense fallback={null}><CoffeeScene index={0} /></Suspense></div>
        <div className="container order-head-grid">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>
            <h1>Your order.</h1>
            <p className="lead">Pay at pickup. Ready in about 10 minutes.</p>
            <ol className="pickup-steps">
              <li>Pick your drinks</li>
              <li>Place the order</li>
              <li>Collect at Pearl District</li>
            </ol>
          </motion.div>
          <div className="order-cups" aria-hidden="true">
            <motion.img src="/img/glass-oat-latte-cut.png" alt="" className="cup-back" width="1024" height="1280" {...bob(0.8)} />
            <motion.img src="/img/glass-nitro-cut.png" alt="" className="cup-front" width="1024" height="1280" {...bob(0)} />
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container order">
        <div>
          {lines.length === 0 && <p className="empty">Your order is empty. Pick something from the <Link className="link" to="/menu">menu</Link>, or start with a pairing below.</p>}
          <ul className="cart">
            <AnimatePresence>
              {lines.map(l => (
                <motion.li key={l.id} layout initial={{ opacity: 0, x: -30, scale: 0.97 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: 60, transition: { duration: 0.3 } }} transition={{ duration: 0.42, ease }}>
                  <img src={`/img/${l.img}`} alt="" />
                  <div><h2>{l.name}</h2><AnimatePresence mode="popLayout" initial={false}><motion.span key={l.qty} className="price num" initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 12, opacity: 0 }}>{money(l.price * l.qty)}</motion.span></AnimatePresence></div>
                  <div className="qty">
                    <button type="button" aria-label={`Remove one ${l.name}`} onClick={() => setQty(l.id, l.qty - 1)}>−</button>
                    <span>{l.qty}</span>
                    <button type="button" aria-label={`Add one ${l.name}`} onClick={() => setQty(l.id, l.qty + 1)}>+</button>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          {pairs.length > 0 && <>
            <h2 className="pairs">Pairs well with</h2>
            <div className="pair-row">
              {pairs.map(m => (
                <button type="button" key={m.id} className="pair" onClick={() => add(m)} aria-label={`Add ${m.name}, ${money(m.price)}`}>
                  <img src={`/img/${m.img}`} alt="" width="56" height="56" /><span>{m.name}</span><b className="num">{money(m.price)}</b>
                </button>
              ))}
            </div>
          </>}
        </div>
        <aside className="summary" aria-label="Order summary">
          <div className="row"><span>Items</span><span className="num">{lines.reduce((s, l) => s + l.qty, 0)}</span></div>
          <div className="row total"><span>Total</span><motion.span key={total} className="num" initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>{money(total)}</motion.span></div>
          <button type="button" className="btn wide" disabled={!lines.length || status.state === 'sending'} onClick={place}>
            {status.state === 'sending' ? 'Placing…' : `Place order, ${money(total)}`}
          </button>
          {status.state === 'error' && <p className="error" role="alert">{status.error}</p>}
          <p className="small-print">Prices are checked on our server.</p>
        </aside>
        </div>
      </section>
    </>
  )
}
