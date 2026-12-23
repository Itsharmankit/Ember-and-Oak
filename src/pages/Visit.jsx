import { useState } from 'react'
import { motion } from 'motion/react'
import { LoadState, mapsUrl, Reveal, ease, useShop } from '../App'
import { scrollToEl } from '../scroll'

const streets = [
  'M0 30 L100 22', 'M0 52 L100 46', 'M0 78 L100 72', 'M18 0 L24 100', 'M66 0 L74 100', 'M0 10 L60 100', 'M85 0 L40 100',
]

export default function Visit() {
  const { locs } = useShop()
  const [active, setActive] = useState(null)
  return (
    <>
      <section className="page-head">
        <div className="container head-grid">
          <div>
            <h1>Come say hi.</h1>
            <p className="lead">Three cafés in Portland. Free wi-fi, outlets, and dogs always welcome.</p>
          </div>
          <div className="hello">
            <motion.img src="/img/hello.webp" alt="A smiling barista in an apron inside the café" width="900" height="1100"
              initial={{ opacity: 0, y: 24, rotate: -4 }} animate={{ opacity: 1, y: 0, rotate: [-4, 2, -2, 0] }}
              transition={{ duration: 1.2, ease }} />
            <motion.p className="hello-bubble" aria-hidden="true"
              initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1, rotate: [0, -6, 6, -4, 0] }}
              transition={{ opacity: { delay: 0.6, duration: 0.3 }, scale: { delay: 0.6, duration: 0.4, ease }, rotate: { delay: 1, duration: 1.2 } }}>
              Hey, hi!
            </motion.p>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container"><LoadState /></div>
        {locs.length > 0 && <div className="container visit">
          <Reveal as="ul" className="locs">
            {locs.map(l => (
              <li key={l.id} id={`cafe-${l.id}`} className={`loc ${active === l.id ? 'on' : ''}`} onMouseEnter={() => setActive(l.id)} onMouseLeave={() => setActive(null)}>
                <img src={`/img/${l.img}`} alt={`Inside the ${l.name} café`} width="1000" height="1333" loading="lazy" />
                <div className="loc-body">
                  <h2>{l.name}</h2>
                  <p>{l.address}</p>
                  <p className="muted">{l.hours}</p>
                  <a className="link" href={mapsUrl(l.address)} target="_blank" rel="noreferrer"
                    onFocus={() => setActive(l.id)} onBlur={() => setActive(null)}>Get directions</a>
                </div>
              </li>
            ))}
          </Reveal>
          <motion.div className="map" role="group" aria-label="Map of the three cafés along the river" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.6, ease }}>
            {/* viewBox matches the % pin coordinates; non-scaling strokes keep lines crisp in the 4:5 box */}
            <svg className="map-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <motion.path className="map-river" d="M38 -5 C 52 20, 30 40, 48 58 S 44 90, 58 105"
                initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.6, delay: 0.2, ease }} />
              {streets.map((d, n) => (
                <motion.path key={n} className="map-street" d={d}
                  initial={{ pathLength: 0, opacity: 0 }} whileInView={{ pathLength: 1, opacity: 1 }} viewport={{ once: true }}
                  transition={{ duration: 1.1, delay: 0.4 + n * 0.05, ease }} />
              ))}
              {locs.length > 1 && (
                <motion.path className="map-route" d={'M' + locs.map(l => `${l.x} ${l.y}`).join(' L')}
                  initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 1.2, duration: 0.6 }} />
              )}
            </svg>
            {locs.map((l, n) => (
              <motion.button type="button" key={l.id} aria-label={`Show ${l.name} in the list`} onClick={() => { setActive(l.id); scrollToEl(document.getElementById(`cafe-${l.id}`)) }} onMouseEnter={() => setActive(l.id)} className={`pin ${active === l.id ? 'on' : ''}`} style={{ left: `${l.x}%`, top: `${l.y}%` }}
                initial={{ opacity: 0, y: -24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.7 + n * 0.1, ease }}>
                <b>{l.name}</b>
              </motion.button>
            ))}
          </motion.div>
        </div>}
      </section>
    </>
  )
}
