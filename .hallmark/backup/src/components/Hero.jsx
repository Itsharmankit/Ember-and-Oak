import { lazy, Suspense, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { drinks } from '../drinks'

const CoffeeScene = lazy(() => import('./CoffeeScene'))
const ease = [0.22, 1, 0.36, 1]

// Figma-style smart animate: every glass is always mounted and springs between these slots.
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

  return (
    <section className="hero" style={{ backgroundColor: d.bg }}>
      <div className="hero-glow" />
      <AnimatePresence mode="popLayout">
        <motion.span key={d.id} className="hero-word" aria-hidden initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -60 }} transition={{ duration: 1, ease }}>
          {d.name.split(' ').at(-1)}
        </motion.span>
      </AnimatePresence>

      {/* Beans float across the whole hero, painted before the glass so they pass behind it. */}
      <div className="beans-layer">
        <Suspense fallback={null}><CoffeeScene index={i} /></Suspense>
      </div>

      <div className="hero-copy">
        <motion.p className="eyebrow" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }}>Specialty roasters · Est. 2014</motion.p>
        <h1>
          {['Slow coffee,', 'bold mornings.'].map((line, n) => (
            <span className="line" key={n}>
              <motion.span className={n ? 'accent' : ''} initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 1, delay: 0.1 + n * 0.12, ease }}>{line}</motion.span>
            </span>
          ))}
        </h1>
        <motion.p className="lead" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.8 }}>
          Single-origin beans roasted every morning in small batches. Pull up a chair, the kettle is always on.
        </motion.p>
        <motion.div className="actions" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65, duration: 0.8, ease }}>
          <Link className="btn" to="/menu">Explore the menu</Link>
          <Link className="btn ghost" to="/visit">Find a café</Link>
        </motion.div>
      </div>

      <div className="hero-stage">
        {drinks.map((x, n) => (
          <motion.img
            key={x.id} src={`/img/glass-${x.id}-cut.png`} alt={n === i ? x.name : ''} className="glass"
            initial={false} animate={slot((n - i + drinks.length) % drinks.length)}
            transition={{ type: 'spring', bounce: 0.2, duration: 1.1 }}
          />
        ))}
      </div>

      <div className="hero-info" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.div key={d.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.5, ease }}>
            <p className="eyebrow">0{i + 1} / 0{drinks.length}</p>
            <h2>{d.name}</h2>
            <p className="muted">{d.note}</p>
            <p className="price">{d.price}</p>
          </motion.div>
        </AnimatePresence>
        <motion.button className="next" onClick={next} aria-label={`Next drink: ${drinks[(i + 1) % drinks.length].name}`}
          whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.9 }} transition={{ type: 'spring', stiffness: 400, damping: 20 }}>
          <AnimatePresence mode="popLayout" initial={false}>
            {/* The arrow shoots out right and a fresh one slides in from the left on every click. */}
            <motion.svg key={i} viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              initial={{ x: -28, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 28, opacity: 0 }} transition={{ duration: 0.35, ease }}>
              <path d="M5 12h14M13 6l6 6-6 6" />
            </motion.svg>
          </AnimatePresence>
        </motion.button>
      </div>
    </section>
  )
}
