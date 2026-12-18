import { lazy, Suspense, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { drinks } from '../drinks'

const CoffeeScene = lazy(() => import('./CoffeeScene'))
const ease = [0.22, 1, 0.36, 1]

// Figma-style smart animate: every cup is always mounted and moves between these slots.
const slot = d => [
  { x: '0%', y: '0%', scale: 1, rotate: 0, opacity: 1, filter: 'blur(0px)' },       // current
  { x: '42%', y: '8%', scale: 0.6, rotate: -14, opacity: 0, filter: 'blur(16px)' },  // next, waiting right
  { x: '0%', y: '18%', scale: 0.45, rotate: 0, opacity: 0, filter: 'blur(16px)' },   // hidden
  { x: '-42%', y: '-6%', scale: 0.6, rotate: 14, opacity: 0, filter: 'blur(16px)' }, // previous, leaving left
][d]

export default function Hero() {
  const [i, setI] = useState(0)
  const d = drinks[i]
  const next = () => setI(n => (n + 1) % drinks.length)
  const [still] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)

  return (
    <section className="hero" style={{ backgroundColor: `var(--drink-${d.id})` }}>
      {/* Beans float across the whole hero, painted before the cups so they pass behind them. */}
      <div className="beans-layer" aria-hidden="true">
        <Suspense fallback={null}><CoffeeScene index={i} side={still ? undefined : 'back'} /></Suspense>
      </div>

      <div className="container hero-grid">
        <motion.div className="hero-copy" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
          <h1>Slow coffee, bold mornings.</h1>
          <p className="lead">Single-origin beans, roasted every morning in small batches.</p>
          <div className="actions">
            <Link className="btn" to="/menu">Explore the menu</Link>
            <Link className="btn ghost" to="/visit">Find a café</Link>
          </div>
        </motion.div>

        <div className="hero-stage">
          {drinks.map((x, n) => (
            <motion.img
              key={x.id} src={`/img/glass-${x.id}-cut.png`} alt={n === i ? x.name : ''} className="glass" width="1024" height="1280"
              fetchPriority={n === 0 ? 'high' : 'low'}
              initial={false} animate={slot((n - i + drinks.length) % drinks.length)}
              transition={{ duration: 0.9, ease }}
            />
          ))}
        </div>

        <div className="hero-info" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div key={d.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.4, ease }}>
              <h2>{d.name}</h2>
              <p>{d.note}</p>
              <p className="price num">{d.price}</p>
            </motion.div>
          </AnimatePresence>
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

      {/* The same bean ring, drawing only the beans orbiting in front of the glass; skipped for reduced motion. */}
      {!still && <div className="beans-layer front" aria-hidden="true">
        <Suspense fallback={null}><CoffeeScene index={i} side="front" /></Suspense>
      </div>}
    </section>
  )
}
