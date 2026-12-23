import { lazy, Suspense, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router-dom'
import { ease, money, useShop } from '../App'
import { drinks } from '../drinks'

const CoffeeScene = lazy(() => import('./CoffeeScene'))

// Figma-style smart animate: every cup is always mounted and moves between these slots.
const slot = d => [
  { x: '0%', y: '0%', scale: 1, rotate: 0, opacity: 1, filter: 'blur(0px)' },       // current
  { x: '42%', y: '8%', scale: 0.6, rotate: -14, opacity: 0, filter: 'blur(16px)' },  // next, waiting right
  { x: '0%', y: '18%', scale: 0.45, rotate: 0, opacity: 0, filter: 'blur(16px)' },   // hidden
  { x: '-42%', y: '-6%', scale: 0.6, rotate: 14, opacity: 0, filter: 'blur(16px)' }, // previous, leaving left
][d]

// A copy of the cup arcs up into the nav's Order button, which gives a small bump as it lands.
function dropIntoOrder(cup) {
  const btn = document.querySelector('.nav .btn')
  const a = cup.getBoundingClientRect(), b = btn.getBoundingClientRect()
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2)
  const copy = cup.cloneNode()
  copy.alt = ''
  copy.className = 'cup-copy'
  Object.assign(copy.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`, transform: 'none' })
  document.body.append(copy)
  copy.animate([
    { transform: 'none', opacity: 1 },
    { transform: `translate(${dx * 0.45}px, ${dy * 0.75}px) scale(0.45) rotate(10deg)`, opacity: 1, offset: 0.5 },
    { transform: `translate(${dx}px, ${dy}px) scale(0.05) rotate(24deg)`, opacity: 0.6 },
  ], { duration: 700, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' }).finished.finally(() => {
    copy.remove()
    btn.animate([{ scale: 1 }, { scale: 1.14 }, { scale: 1 }], { duration: 320, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' })
  })
}

export default function Hero() {
  const { menu, add, drink: i, setDrink } = useShop()
  const [ready, setReady] = useState(false) // first cup has loaded: show it whole, then fetch the rest
  const still = useReducedMotion()
  const cups = useRef([])
  const d = drinks[i]
  const drink = menu.find(m => m.id === d.id)
  const next = () => setDrink(n => (n + 1) % drinks.length)
  const order = () => { add(drink); if (!still) dropIntoOrder(cups.current[i]) }

  return (
    <section className="hero">
      {/* Beans float around the cup, painted before it so they pass behind. */}
      <div className="beans-layer" aria-hidden="true">
        {ready && <Suspense fallback={null}><CoffeeScene index={i} side={still ? undefined : 'back'} /></Suspense>}
      </div>

      <div className="container hero-grid">
        <motion.div className="hero-copy" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
          <h1>Slow coffee, bold mornings.</h1>
          <p className="lead">Single-origin beans, roasted every morning in small batches.</p>
          <div className="actions">
            <Link className="btn ghost" to="/menu">Explore the menu</Link>
            <Link className="link" to="/visit">Find a café</Link>
          </div>
        </motion.div>

        <div className="hero-view">
        {/* The drink's name, huge behind the cup. Decoration: the readable name is beside the price. */}
        <div className="hero-word" aria-hidden="true" style={{ '--chars': Math.max(...d.word.map(w => w.length)) }}>
          <AnimatePresence mode="wait">
            <motion.p key={d.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }} transition={{ duration: 0.4, ease }}>
              {d.word[0]}<br />{d.word[1]}
            </motion.p>
          </AnimatePresence>
        </div>
        <div className="hero-stage">
          {drinks.map((x, n) => (n === 0 || ready) && (
            <motion.div
              key={x.id} className="glass" style={{ '--foot': `${x.foot}%` }}
              initial={n === 0 ? { opacity: 0, scale: 0.94 } : false} animate={ready ? slot((n - i + drinks.length) % drinks.length) : undefined}
              transition={{ duration: 0.9, ease }}
            >
              <img className="glass-shadow" src={`/img/glass-${x.id}-cut.webp`} alt="" width="1024" height="1280" />
              <img ref={el => { cups.current[n] = el }} src={`/img/glass-${x.id}-cut.webp`} alt={n === i ? x.name : ''} width="1024" height="1280"
                fetchPriority={n === 0 ? 'high' : 'low'} onLoad={n === 0 ? () => setReady(true) : undefined} />
            </motion.div>
          ))}
        </div>
        </div>

        <div className="hero-info">
          <div className="hero-drink" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div key={d.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }} transition={{ duration: 0.4, ease }}>
                <h2>{d.name}</h2>
                <p>{d.note}</p>
                <p className="price num">{drink ? money(drink.price) : '\u00a0'}</p>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="hero-buttons">
            <button type="button" className="btn" disabled={!drink} onClick={order} aria-label={`Add ${d.name} to order`}>Add to order</button>
            <button type="button" className="next" onClick={next} aria-label={`Next drink: ${drinks[(i + 1) % drinks.length].name}`}>
              <AnimatePresence mode="popLayout" initial={false}>
                {/* The arrow leaves right and a fresh one slides in from the left on every click. */}
                <motion.svg key={i} viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
                  initial={{ x: -28, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 28, opacity: 0 }} transition={{ duration: 0.3, ease }}>
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </motion.svg>
              </AnimatePresence>
            </button>
          </div>
        </div>
      </div>

      {/* The same bean ring, drawing only the beans orbiting in front of the glass; skipped for reduced motion. */}
      {ready && !still && <div className="beans-layer front" aria-hidden="true">
        <Suspense fallback={null}><CoffeeScene index={i} side="front" /></Suspense>
      </div>}
    </section>
  )
}
