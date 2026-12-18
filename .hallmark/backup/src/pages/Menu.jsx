import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Title } from '../components/Motion'
import { Reveal, money, useShop, ease } from '../App'

const cats = ['All', 'Espresso', 'Cold', 'Bakery', 'Beans']

export default function Menu() {
  const { menu, add } = useShop()
  const [cat, setCat] = useState('All')
  const list = menu.filter(m => cat === 'All' || m.cat === cat)
  return (
    <>
      <section className="page-head">
        <Reveal><p className="eyebrow">Served daily · 7am–9pm</p></Reveal>
        <Title as="h1">The Menu.</Title>
        <Reveal delay={0.2}><p className="lead">Roasted this very morning.</p></Reveal>
        <motion.div className="tabs" role="tablist" initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.06, delayChildren: 0.35 } } }}>
          {cats.map(c => (
            <motion.button key={c} role="tab" aria-selected={c === cat} className={c === cat ? 'on' : ''} onClick={() => setCat(c)}
              variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }} whileTap={{ scale: 0.94 }}>
              {c === cat && <motion.span layoutId="tab" className="tab-bg" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
              <span>{c}</span>
            </motion.button>
          ))}
        </motion.div>
      </section>
      <section className="section">
        <motion.ul className="menu-grid" layout>
          <AnimatePresence mode="popLayout">
            {list.map((m, n) => (
              <motion.li key={m.id} layout className="menu-item"
                initial={{ opacity: 0, y: 30, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, scale: 0.94, filter: 'blur(6px)' }}
                transition={{ duration: 0.6, delay: n * 0.05, ease, layout: { type: 'spring', stiffness: 300, damping: 30 } }}>
                <div className="menu-thumb"><img src={`/img/${m.img}`} alt="" loading="lazy" /></div>
                <div>
                  <div className="row"><h3>{m.name}</h3><span className="price">{money(m.price)}</span></div>
                  <p className="muted">{m.desc}</p>
                  <motion.button whileTap={{ scale: 0.94 }} className="btn small ghost-dark" onClick={() => add(m)}>Add to order</motion.button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </section>
    </>
  )
}
