import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import HeadCups from '../components/HeadCups'
import { LoadState, money, useShop, ease } from '../App'

const cats = ['All', 'Espresso', 'Cold', 'Bakery', 'Beans']

export default function Menu() {
  const { menu, add } = useShop()
  const [cat, setCat] = useState('All')
  const list = menu.filter(m => cat === 'All' || m.cat === cat)
  return (
    <>
      <section className="page-head compact">
        <div className="container">
          <div className="cups-head">
            <div>
              <h1>The menu</h1>
              <p className="lead">Roasted every morning at Pearl District.</p>
            </div>
            <HeadCups ids={['mocha', 'tonic', 'nitro', 'oat-latte']} />
          </div>
          <div className="tabs" role="group" aria-label="Filter the menu">
            {cats.map(c => (
              <button type="button" key={c} aria-pressed={c === cat} className={c === cat ? 'on' : ''} onClick={() => setCat(c)}>
                {c === cat && <motion.span layoutId="tab" className="tab-bg" transition={{ duration: 0.3, ease }} />}
                <span>{c}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
      <section className="section tight">
        <div className="container">
          <LoadState />
          <ul className="menu-list">
            <AnimatePresence mode="popLayout" initial={false}>
              {list.map(m => (
                <motion.li key={m.id} layout className="menu-item" style={{ '--field': `var(--drink-${m.id})` }}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease }}>
                  <img src={`/img/${m.img}`} alt="" width="120" height="120" loading="lazy" />
                  <div className="menu-text">
                    <h2>{m.name}</h2>
                    <p>{m.desc}</p>
                  </div>
                  <span className="price num">{money(m.price)}</span>
                  <button type="button" className="btn small" onClick={() => add(m)} aria-label={`Add ${m.name} to order`}>Add</button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>
      </section>
    </>
  )
}
