import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Title, stagger, item } from '../components/Motion'
import { Reveal, money, useShop } from '../App'

export default function Order() {
  const { menu, cart, add, setQty, clear } = useShop()
  const [status, setStatus] = useState({ state: 'idle' })
  const lines = Object.entries(cart).map(([id, qty]) => ({ ...menu.find(m => m.id === id), qty })).filter(l => l.name)
  const total = lines.reduce((s, l) => s + l.price * l.qty, 0)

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
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }}>
          <p className="eyebrow">Order #{o.id}</p>
          <h1>Brewing now.</h1>
          <p className="lead">{money(o.total)} · ready for pickup in about {o.readyIn} minutes at Pearl District.</p>
          <Link className="btn" to="/menu">Order something else</Link>
        </motion.div>
      </section>
    )
  }

  return (
    <>
      <section className="page-head"><Reveal><p className="eyebrow">Pickup in ~10 min</p></Reveal><Title as="h1">Your order.</Title></section>
      <section className="section order">
        <div>
          {lines.length === 0 && <p className="lead dark-text">Nothing here yet. <Link className="link" to="/menu">Browse the menu →</Link></p>}
          <ul className="cart">
            <AnimatePresence>
              {lines.map(l => (
                <motion.li key={l.id} layout initial={{ opacity: 0, x: -30, scale: 0.97 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: 60, transition: { duration: 0.3 } }} transition={{ type: 'spring', stiffness: 320, damping: 28 }}>
                  <img src={`/img/${l.img}`} alt="" />
                  <div><h3>{l.name}</h3><AnimatePresence mode="popLayout" initial={false}><motion.span key={l.qty} className="price" initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 12, opacity: 0 }}>{money(l.price * l.qty)}</motion.span></AnimatePresence></div>
                  <div className="qty">
                    <button aria-label={`Remove one ${l.name}`} onClick={() => setQty(l.id, l.qty - 1)}>−</button>
                    <span>{l.qty}</span>
                    <button aria-label={`Add one ${l.name}`} onClick={() => setQty(l.id, l.qty + 1)}>+</button>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          <h3 className="pairs">Pairs well with</h3>
          <motion.div className="pair-row" variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }}>
            {menu.filter(m => !cart[m.id]).slice(0, 4).map(m => (
              <motion.button key={m.id} variants={item} whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }} className="pair" onClick={() => add(m)}><img src={`/img/${m.img}`} alt="" /><span>{m.name}</span><b>{money(m.price)} +</b></motion.button>
            ))}
          </motion.div>
        </div>
        <motion.aside className="summary" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}>
          <p className="eyebrow">Summary</p>
          <div className="row"><span>Items</span><span>{lines.reduce((s, l) => s + l.qty, 0)}</span></div>
          <div className="row total"><span>Total</span><motion.span key={total} initial={{ scale: 1.15, color: '#d69455' }} animate={{ scale: 1, color: '#f4ede3' }} transition={{ duration: 0.5 }}>{money(total)}</motion.span></div>
          <button className="btn wide" disabled={!lines.length || status.state === 'sending'} onClick={place}>
            {status.state === 'sending' ? 'Placing…' : `Place order · ${money(total)}`}
          </button>
          {status.state === 'error' && <p className="error" role="alert">{status.error}</p>}
          <p className="muted small-print">Pay at pickup. Prices are checked on our server.</p>
        </motion.aside>
      </section>
    </>
  )
}
