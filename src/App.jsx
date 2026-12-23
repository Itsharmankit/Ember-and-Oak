import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { NavLink, Link, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import Home from './pages/Home'
import Menu from './pages/Menu'
import Story from './pages/Story'
import Visit from './pages/Visit'
import Order from './pages/Order'
import { useSmoothScroll, scrollToTop, ScrollFx } from './scroll'
import { drinks } from './drinks'
import { CART, PICKUP, PLACED, loadCart, loadPickup, loadPlaced, save } from './cart'

const Shop = createContext(null)
export const useShop = () => useContext(Shop)
export const money = c => `$${(c / 100).toFixed(2)}`
export const mapsUrl = address => `https://www.google.com/maps/search/${encodeURIComponent(address + ' Portland OR')}`
export const ease = [0.22, 1, 0.36, 1]

// The page's one reveal: a short fade-up as a block scrolls in. MotionConfig below skips it under reduced motion.
export const Reveal = ({ children, delay = 0, className, as = 'div' }) => {
  const C = motion[as]
  return <C className={className} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.6, delay, ease }}>{children}</C>
}

const getJson = url => fetch(url).then(r => { if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.json() })

// Shown wherever the menu or cafés would be, while they load or when they fail.
export const LoadState = () => {
  const { load, retry } = useShop()
  if (load === 'loading') return <p className="load-state" role="status">Loading…</p>
  if (load === 'error') return (
    <div className="load-state" role="alert">
      <p>We couldn't load the menu and cafés. Check your connection and try again.</p>
      <button type="button" className="btn" onClick={retry}>Try again</button>
    </div>
  )
  return null
}

const titles = { '/': 'Ember & Oak Coffee', '/menu': 'Menu | Ember & Oak Coffee', '/story': 'Our Story | Ember & Oak Coffee', '/visit': 'Visit | Ember & Oak Coffee', '/order': 'Your order | Ember & Oak Coffee' }

// Each page has one flavour colour; Home takes the colour of the drink in the hero.
const fields = { '/menu': 'nitro', '/story': 'flat-white', '/visit': 'tonic', '/order': 'oat-latte' }

export default function App() {
  const [menu, setMenu] = useState([])
  const [locs, setLocs] = useState([])
  const [load, setLoad] = useState('loading')
  const [cart, setCart] = useState(loadCart)
  const [pickup, setPickup] = useState(loadPickup)
  const [placed, setPlaced] = useState(loadPlaced) // the last confirmed order, until a new one is started
  const [drink, setDrink] = useState(0) // index of the drink in the hero
  const [toast, setToast] = useState(null)
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  const main = useRef(null)
  const burger = useRef(null)

  const retry = useCallback(() => {
    setLoad('loading')
    Promise.all([getJson('/api/menu'), getJson('/api/locations')])
      .then(([m, l]) => {
        setMenu(m); setLocs(l); setLoad('ready')
        setCart(c => Object.fromEntries(Object.entries(c).filter(([id]) => m.some(x => x.id === id)))) // drop items no longer sold
      })
      .catch(() => setLoad('error'))
  }, [])
  useEffect(retry, [retry])
  useEffect(() => save('localStorage', CART, cart), [cart])
  useEffect(() => save('localStorage', PICKUP, pickup), [pickup])
  useEffect(() => save('sessionStorage', PLACED, placed), [placed])
  useEffect(() => { document.title = titles[loc.pathname] || 'Not found | Ember & Oak Coffee' }, [loc.pathname])
  useSmoothScroll()
  useEffect(() => setOpen(false), [loc.pathname])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 6000); return () => clearTimeout(t) }, [toast])

  const add = item => { setCart(c => ({ ...c, [item.id]: Math.min((c[item.id] || 0) + 1, 20) })); setPlaced(null); setToast({ name: item.name }) }
  const setQty = (id, q) => setCart(({ [id]: _, ...rest }) => (q > 0 ? { ...rest, [id]: Math.min(q, 20) } : rest))
  const count = Object.values(cart).reduce((a, b) => a + b, 0)

  return (
    <MotionConfig reducedMotion="user">
    <Shop.Provider value={{ drink, setDrink, menu, locs, load, retry, cart, add, setQty, pickup, setPickup, placed, setPlaced, clear: () => { setCart({}); setPickup(p => ({ ...p, time: '' })) } }}>
    <div style={{ '--field': `var(--drink-${loc.pathname === '/' ? drinks[drink].id : fields[loc.pathname] || 'mocha'})` }}>
      <header className="nav" onKeyDown={e => { if (e.key === 'Escape' && open) { setOpen(false); burger.current.focus() } }}>
        <Link to="/" className="logo" aria-label="Ember & Oak, home">Ember &amp; Oak</Link>
        <nav className={open ? 'open' : ''}>
          {[['/', 'Home'], ['/menu', 'Menu'], ['/story', 'Our Story'], ['/visit', 'Visit']].map(([to, l]) => <NavLink key={to} to={to} end>{l}</NavLink>)}
        </nav>
        <Link to="/order" className="btn small">Order{count ? ` (${count})` : ''}</Link>
        <button type="button" ref={burger} className="burger" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} onClick={() => setOpen(o => !o)}><span /><span /></button>
      </header>

      {/* Jump to the top only once the old page has faded out. */}
      <AnimatePresence mode="wait" onExitComplete={scrollToTop}>
        <motion.main key={loc.pathname} ref={main} tabIndex={-1} onAnimationStart={() => { if (loc.key !== 'default' && document.activeElement === document.body) main.current?.focus({ preventScroll: true }) }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.18 } }} transition={{ duration: 0.35 }}>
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
        {toast && loc.pathname !== '/order' && (
          <motion.div className="toast" role="status" initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }} transition={{ duration: 0.42, ease }}>
            Added {toast.name}. <Link to="/order">View order</Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    </Shop.Provider>
    </MotionConfig>
  )
}
