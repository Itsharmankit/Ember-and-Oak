import { createContext, useContext, useEffect, useState } from 'react'
import { NavLink, Link, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import Home from './pages/Home'
import Menu from './pages/Menu'
import Story from './pages/Story'
import Visit from './pages/Visit'
import Order from './pages/Order'
import { useSmoothScroll, ScrollFx } from './scroll'

const Shop = createContext(null)
export const useShop = () => useContext(Shop)
export const money = c => `$${(c / 100).toFixed(2)}`
export const ease = [0.22, 1, 0.36, 1]

// The page's one reveal: a short fade-up as a block scrolls in. MotionConfig below skips it under reduced motion.
export const Reveal = ({ children, delay = 0, className, as = 'div' }) => {
  const C = motion[as]
  return <C className={className} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.6, delay, ease }}>{children}</C>
}

export default function App() {
  const [menu, setMenu] = useState([])
  const [cart, setCart] = useState({})
  const [toast, setToast] = useState(null)
  const [open, setOpen] = useState(false)
  const loc = useLocation()

  useEffect(() => { fetch('/api/menu').then(r => r.json()).then(setMenu).catch(() => setMenu([])) }, [])
  useSmoothScroll(loc.pathname)
  useEffect(() => setOpen(false), [loc.pathname])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 2200); return () => clearTimeout(t) }, [toast])

  const add = item => { setCart(c => ({ ...c, [item.id]: Math.min((c[item.id] || 0) + 1, 20) })); setToast(item.name) }
  const setQty = (id, q) => setCart(({ [id]: _, ...rest }) => (q > 0 ? { ...rest, [id]: Math.min(q, 20) } : rest))
  const count = Object.values(cart).reduce((a, b) => a + b, 0)

  return (
    <MotionConfig reducedMotion="user">
    <Shop.Provider value={{ menu, cart, add, setQty, clear: () => setCart({}) }}>
      <header className="nav">
        <Link to="/" className="logo" aria-label="Ember & Oak, home">Ember &amp; Oak</Link>
        <nav className={open ? 'open' : ''}>
          {[['/', 'Home'], ['/menu', 'Menu'], ['/story', 'Our Story'], ['/visit', 'Visit']].map(([to, l]) => <NavLink key={to} to={to} end>{l}</NavLink>)}
        </nav>
        <Link to="/order" className="btn small">Order{count ? ` (${count})` : ''}</Link>
        <button type="button" className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(o => !o)}><span /><span /></button>
      </header>

      <AnimatePresence mode="wait">
        <motion.main key={loc.pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
          <Routes location={loc}>
            <Route path="/" element={<Home />} />
            <Route path="/menu" element={<Menu />} />
            <Route path="/story" element={<Story />} />
            <Route path="/visit" element={<Visit />} />
            <Route path="/order" element={<Order />} />
            <Route path="*" element={<section className="page-head"><div className="container"><h1>Not found</h1><p className="lead">That page does not exist.</p><Link className="btn" to="/">Go home</Link></div></section>} />
          </Routes>
          <ScrollFx ready={menu.length} />
        </motion.main>
      </AnimatePresence>

      <footer className="footer">
        <div className="container">
          <p className="footer-mast">Ember &amp; Oak</p>
          <div className="footer-row">
            <p>Small-batch coffee, roasted in house in Portland since 2014.</p>
            <nav aria-label="Footer">
              {[['/menu', 'Menu'], ['/story', 'Our Story'], ['/visit', 'Visit'], ['/order', 'Order']].map(([to, l]) => <Link key={to} to={to}>{l}</Link>)}
            </nav>
          </div>
        </div>
      </footer>

      <AnimatePresence>
        {toast && (
          <motion.div className="toast" role="status" initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }} transition={{ duration: 0.42, ease }}>
            Added {toast}. <Link to="/order">View order</Link>
          </motion.div>
        )}
      </AnimatePresence>
    </Shop.Provider>
    </MotionConfig>
  )
}
