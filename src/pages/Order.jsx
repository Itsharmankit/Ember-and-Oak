import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import HeadCups from '../components/HeadCups'
import { LoadState, mapsUrl, money, useShop, ease } from '../App'
import { scrollToEl, scrollToTop } from '../scroll'
import { pickupSlots } from '../../pickup'

const starters = ['nitro', 'flat-white', 'oat-latte', 'croissant']

function Confirmation({ order: o }) {
  const heading = useRef(null)
  useEffect(() => { scrollToTop(); heading.current.focus({ preventScroll: true }) }, [])
  return (
    <section className="page-head confirm">
      <motion.div className="container confirm-grid" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>
        <div>
          <h1 ref={heading} tabIndex={-1}>{o.pickup === 'asap' ? 'Brewing now.' : 'See you soon.'}</h1>
          <p className="lead">{o.ready}, Portland time. Pay when you collect.</p>
          <Link className="btn" to="/menu">Order something else</Link>
        </div>
        <div className="receipt">
          <h2>Order {o.id}</h2>
          <p><b>{o.cafe}</b><br />{o.address}<br /><a className="link" href={mapsUrl(o.address)} target="_blank" rel="noreferrer">Get directions</a></p>
          <ul>
            {o.lines.map(l => <li key={l.id} className="row"><span>{l.qty} × {l.name}</span><span className="num">{money(l.total)}</span></li>)}
          </ul>
          <p className="row total"><span>Total</span><span className="num">{money(o.total)}</span></p>
        </div>
      </motion.div>
    </section>
  )
}

export default function Order() {
  const { menu, locs, load, cart, pickup, setPickup, placed, setPlaced, add, setQty, clear } = useShop()
  const [status, setStatus] = useState({ state: 'idle' })
  const timeSelect = useRef(null)

  const lines = Object.entries(cart).map(([id, qty]) => ({ ...menu.find(m => m.id === id), qty })).filter(l => l.name)
  const total = lines.reduce((s, l) => s + l.price * l.qty, 0)
  // Something baked with a drink, an espresso drink with something baked.
  const goesWith = lines.map(l => (l.cat === 'Bakery' ? 'Espresso' : 'Bakery'))
  const pairs = menu.filter(m => !cart[m.id] && (lines.length ? goesWith.includes(m.cat) : starters.includes(m.id))).slice(0, 4)

  const cafe = locs.find(l => l.id === pickup.cafe) || locs[0]
  const slots = cafe ? pickupSlots(cafe, lines.length) : []
  // A time the customer chose is never swapped for another: when it stops being possible, they choose again.
  const slot = pickup.time ? slots.find(s => s.value === pickup.time) : slots[0]
  const sending = status.state === 'sending'

  const choose = change => { setPickup(p => ({ ...p, ...change })); setStatus({ state: 'idle' }) }

  // Removing a line removes the focused button too, so move focus to a neighbour, or to the way forward.
  function less(l, i) {
    setQty(l.id, l.qty - 1)
    if (l.qty > 1) return
    const near = lines[i + 1] || lines[i - 1]
    requestAnimationFrame(() => document.getElementById(near ? `less-${near.id}` : 'to-menu')?.focus())
  }

  async function place() {
    if (!slot) { scrollToEl(timeSelect.current); timeSelect.current.focus({ preventScroll: true }); return }
    setStatus({ state: 'sending' })
    try {
      const r = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: lines.map(({ id, qty }) => ({ id, qty })), cafe: cafe.id, pickup: slot.value }) })
      const body = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(body.error)
      clear()
      setPlaced(body)
    } catch (e) {
      // fetch rejects with a TypeError when the network fails; its text is not for customers
      setStatus({ state: 'error', error: (!(e instanceof TypeError) && e.message) || "We couldn't place your order. Your basket is saved, so please try again." })
    }
  }

  if (placed) return <Confirmation order={placed} />

  const label = sending ? 'Placing…' : slot ? `Place order, ${money(total)}` : 'Choose another time'
  const error = status.state === 'error' && slot && <p className="error" role="alert">{status.error}</p>
  return (
    <>
      <section className="page-head compact slim">
        <div className="container cups-head">
          <div>
            <h1>Your order.</h1>
            <p className="lead">Choose a café and a time, then pay when you collect.</p>
          </div>
          <HeadCups ids={['nitro', 'mocha', 'tonic']} />
        </div>
      </section>
      <section className="section tight slim">
        <div className="container"><LoadState /></div>
        {load === 'ready' && <div className={`container order ${lines.length ? '' : 'none'}`}>
          <div>
            {lines.length === 0 && <p className="empty">Your order is empty. Pick something from the <Link id="to-menu" className="link" to="/menu">menu</Link>, or start with one of these.</p>}
            <ul className="cart">
              <AnimatePresence initial={false}>
                {lines.map((l, i) => (
                  <motion.li key={l.id} layout initial={{ opacity: 0, x: -30, scale: 0.97 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: 60, transition: { duration: 0.2 } }} transition={{ duration: 0.42, ease }}>
                    <img src={`/img/${l.img}`} alt="" />
                    <div><h2>{l.name}</h2><AnimatePresence mode="popLayout" initial={false}><motion.span key={l.qty} className="price num" initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 12, opacity: 0 }}>{money(l.price * l.qty)}</motion.span></AnimatePresence></div>
                    <div className="qty">
                      <button type="button" id={`less-${l.id}`} aria-label={`Remove one ${l.name}`} onClick={() => less(l, i)}>−</button>
                      <span>{l.qty}</span>
                      <button type="button" aria-label={`Add one ${l.name}`} disabled={l.qty >= 20} onClick={() => setQty(l.id, l.qty + 1)}>+</button>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            {pairs.length > 0 && <>
              {lines.length > 0 && <h2 className="pairs">Goes well with your order</h2>}
              <div className="pair-row">
                {pairs.map(m => (
                  <button type="button" key={m.id} className="pair" onClick={() => add(m)} aria-label={`Add ${m.name}, ${money(m.price)}`}>
                    <img src={`/img/${m.img}`} alt="" width="56" height="56" /><span>{m.name}</span><b className="num">{money(m.price)}</b>
                  </button>
                ))}
              </div>
            </>}
          </div>
          {lines.length > 0 && <aside className="summary" aria-label="Pickup and total">
            <fieldset className="cafes">
              <legend>Pickup café</legend>
              {locs.map(l => (
                <label key={l.id}><input type="radio" name="cafe" value={l.id} checked={l.id === cafe.id} onChange={() => choose({ cafe: l.id })} /><span><b>{l.name}</b> {l.hours}</span></label>
              ))}
            </fieldset>
            <div className="time">
              <label htmlFor="pickup-time">Pickup time, Portland time</label>
              <select id="pickup-time" ref={timeSelect} value={slot?.value || ''} onChange={e => choose({ time: e.target.value })} aria-invalid={!slot} aria-describedby={slot ? undefined : 'time-gone'}>
                {!slot && <option value="" disabled>Choose another time</option>}
                {slots.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
              {!slot && <p id="time-gone" className="error" role="alert">The time you chose is no longer possible for this order at {cafe.name}. Choose another one.</p>}
            </div>
            <div className="row total"><span>Total</span><motion.span key={total} className="num" initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>{money(total)}</motion.span></div>
            <button type="button" className="btn wide" disabled={sending} onClick={place}>{label}</button>
            {error}
          </aside>}
        </div>}
      </section>
      {/* Phones: the order button stays in reach, with the pickup it will use. */}
      {load === 'ready' && lines.length > 0 && (
        <div className="order-bar">
          {error}
          <p>{cafe.name}. {slot ? slot.label : 'Your pickup time is no longer possible.'}</p>
          <button type="button" className="btn wide" disabled={sending} onClick={place}>{label}</button>
        </div>
      )}
    </>
  )
}
