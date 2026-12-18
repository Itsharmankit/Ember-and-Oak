import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { Title } from '../components/Motion'
import { Reveal, ease } from '../App'

const streets = [
  'M0 30 L100 22', 'M0 52 L100 46', 'M0 78 L100 72', 'M18 0 L24 100', 'M66 0 L74 100', 'M0 10 L60 100', 'M85 0 L40 100',
]

export default function Visit() {
  const [locs, setLocs] = useState([])
  const [active, setActive] = useState(null)
  useEffect(() => { fetch('/api/locations').then(r => r.json()).then(setLocs).catch(() => setLocs([])) }, [])
  return (
    <>
      <section className="page-head accent-head">
        <Reveal><p className="eyebrow">Three cafés · One Portland</p></Reveal>
        <Title as="h1">Come say hi.</Title>
        <Reveal delay={0.2}><p className="lead">Free wi-fi, outlets, and dogs always welcome.</p></Reveal>
      </section>
      <section className="section visit">
        <div className="locs">
          {locs.map((l, n) => (
            <motion.div key={l.id} className={`loc ${active === l.id ? 'on' : ''}`}
              initial={{ opacity: 0, x: -50 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.9, delay: n * 0.12, ease }}>
              <div onMouseEnter={() => setActive(l.id)} onMouseLeave={() => setActive(null)}>
                <div className="loc-img"><img src={`/img/${l.img}`} alt={`${l.name} café`} loading="lazy" /></div>
                <div className="loc-body">
                  <h3>{l.name}</h3>
                  <p>{l.address}</p>
                  <p className="muted">{l.hours}</p>
                  <a className="link" href={`https://www.google.com/maps/search/${encodeURIComponent(l.address + ' Portland OR')}`} target="_blank" rel="noreferrer">Get directions →</a>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        <motion.div className="map" initial={{ opacity: 0, scale: 0.94 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 1, ease }}>
          {/* viewBox matches the % pin coordinates; non-scaling strokes keep lines crisp in the 4:5 box */}
          <svg className="map-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <motion.path className="map-river" d="M38 -5 C 52 20, 30 40, 48 58 S 44 90, 58 105"
              initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.8, delay: 0.2, ease }} />
            {streets.map((d, n) => (
              <motion.path key={n} className="map-street" d={d}
                initial={{ pathLength: 0, opacity: 0 }} whileInView={{ pathLength: 1, opacity: 1 }} viewport={{ once: true }}
                transition={{ duration: 1.2, delay: 0.4 + n * 0.08, ease }} />
            ))}
            {locs.length > 1 && (
              <motion.path className="map-route" d={'M' + locs.map(l => `${l.x} ${l.y}`).join(' L')}
                initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 1.4, duration: 0.8 }} />
            )}
          </svg>
          {locs.map((l, n) => (
            <motion.span key={l.id} className={`pin ${active === l.id ? 'on' : ''}`} style={{ left: `${l.x}%`, top: `${l.y}%` }}
              initial={{ opacity: 0, y: -40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.7 + n * 0.15 }}>
              <b>{l.name}</b>
            </motion.span>
          ))}
        </motion.div>
      </section>
    </>
  )
}
