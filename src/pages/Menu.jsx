import { useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { AnimatePresence, motion } from 'motion/react'
import { money, useShop, ease } from '../App'

const cats = ['All', 'Espresso', 'Cold', 'Bakery', 'Beans']

export default function Menu() {
  const { menu, add } = useShop()
  const [cat, setCat] = useState('All')
  const list = menu.filter(m => cat === 'All' || m.cat === cat)
  const root = useRef(null)

  // Scroll effects, rebuilt when the tab changes the rows. Inner parts move, never the motion rows themselves.
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('.menu-head h1', { yPercent: 0, scale: 1 }, { yPercent: -40, scale: 0.92, transformOrigin: 'left bottom', ease: 'none', scrollTrigger: { trigger: '.menu-head', start: 'top top', end: 'bottom top', scrub: true } })
      gsap.utils.toArray('.menu-item').forEach((row, n) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: 'top bottom', end: 'top 70%', scrub: true } })
        tl.fromTo(row.querySelector('img'), { scale: 0.6, rotate: n % 2 ? 8 : -8 }, { scale: 1, rotate: 0, ease: 'none' }, 0)
          .fromTo(row.querySelector('.menu-text'), { x: n % 2 ? 48 : -48 }, { x: 0, ease: 'none' }, 0)
          .fromTo(row.querySelector('.price'), { y: 24 }, { y: 0, ease: 'none' }, 0)
      })
    })
    const settle = gsap.delayedCall(0.4, () => ScrollTrigger.refresh()) // after the tab's exit fade
    return () => settle.kill()
  }, { scope: root, dependencies: [cat, menu.length], revertOnUpdate: true })

  return (
    <div ref={root}>
      <section className="page-head menu-head">
        <div className="container">
          <h1>The menu</h1>
          <p className="lead">Roasted every morning at Pearl District.</p>
          <div className="tabs" role="tablist" aria-label="Menu sections">
            {cats.map(c => (
              <button type="button" key={c} role="tab" aria-selected={c === cat} className={c === cat ? 'on' : ''} onClick={() => setCat(c)}>
                {c === cat && <motion.span layoutId="tab" className="tab-bg" transition={{ duration: 0.3, ease }} />}
                <span>{c}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <ul className="menu-list">
            <AnimatePresence mode="popLayout" initial={false}>
              {list.map(m => (
                <motion.li key={m.id} layout className="menu-item"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease }}>
                  <img src={`/img/${m.img}`} alt="" width="120" height="120" loading="lazy" />
                  <div className="menu-text">
                    <h2>{m.name}</h2>
                    <p>{m.desc}</p>
                  </div>
                  <span className="price num">{money(m.price)}</span>
                  <button type="button" className="btn small ghost-dark" onClick={() => add(m)} aria-label={`Add ${m.name} to order`}>Add</button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>
      </section>
    </div>
  )
}
