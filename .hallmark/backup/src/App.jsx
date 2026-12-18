import { createContext, useContext, useEffect, useState } from 'react'
import { NavLink, Link, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import Home from './pages/Home'
import Menu from './pages/Menu'
import Story from './pages/Story'
import Visit from './pages/Visit'
import Order from './pages/Order'

const Shop = createContext(null)
export const useShop = () => useContext(Shop)
export const money = c => `$${(c / 100).toFixed(2)}`
export const ease = [0.22, 1, 0.36, 1]

// Fade-up on scroll, used by every page.
export const Reveal = ({ children, delay = 0, className, as = 'div' }) => {
  const C = motion[as]
  return <C className={className} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.9, delay, ease }}>{children}</C>
}

export default function App() {
  const [menu, setMenu] = useState([])
  const [cart, setCart] = useState({})
  const [toast, setToast] = useState(null)
  const [open, setOpen] = useState(false)
  const loc = useLocation()

  useEffect(() => { fetch('/api/menu').then(r => r.json()).then(setMenu).catch(() => setMenu([])) }, [])
  useEffect(() => { setOpen(false); window.scrollTo(0, 0) }, [loc.pathname])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 2200); return () => clearTimeout(t) }, [toast])

  const add = item => { setCart(c => ({ ...c, [item.id]: Math.min((c[item.id] || 0) + 1, 20) })); setToast(item.name) }
  const setQty = (id, q) => setCart(({ [id]: _, ...rest }) => (q > 0 ? { ...rest, [id]: Math.min(q, 20) } : rest))
  const count = Object.values(cart).reduce((a, b) => a + b, 0)

  return (
    <Shop.Provider value={{ menu, cart, add, setQty, clear: () => setCart({}) }}>
      <header className="nav">
        <Link to="/" className="logo"><span className="dot" />Ember &amp; Oak</Link>
        <nav className={open ? 'open' : ''}>
          {[['/', 'Home'], ['/menu', 'Menu'], ['/story', 'Our Story'], ['/visit', 'Visit']].map(([to, l]) => <NavLink key={to} to={to} end>{l}</NavLink>)}
        </nav>
        <Link to="/order" className="btn small">Order{count ? ` · ${count}` : ''}</Link>
        <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(o => !o)}><span /><span /></button>
      </header>

      <AnimatePresence mode="wait">
        <motion.main key={loc.pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
          <Routes location={loc}>
            <Route path="/" element={<Home />} />
            <Route path="/menu" element={<Menu />} />
            <Route path="/story" element={<Story />} />
            <Route path="/visit" element={<Visit />} />
            <Route path="/order" element={<Order />} />
            <Route path="*" element={<section className="page-head"><h1>Not found</h1><Link className="btn" to="/">Go home</Link></section>} />
          </Routes>
        </motion.main>
      </AnimatePresence>

      <footer className="footer">
        <div>
          <p className="logo">Ember &amp; Oak</p>
          <p className="muted">Small-batch coffee, roasted in house and poured with intention since 2014.</p>
        </div>
        <div><p className="eyebrow">Visit</p><p>12 Roaster Lane<br />Portland, OR</p></div>
        <div><p className="eyebrow">Hours</p><p>Mon–Fri 7am–9pm<br />Sat–Sun 8am–10pm</p></div>
        <p className="footer-word" aria-hidden>Ember &amp; Oak</p>
      </footer>

      <AnimatePresence>
        {toast && (
          <motion.div className="toast" role="status" initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 30 }}>
            Added {toast} · <Link to="/order">View order</Link>
          </motion.div>
        )}
      </AnimatePresence>
    </Shop.Provider>
  )
}
