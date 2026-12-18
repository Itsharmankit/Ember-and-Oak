import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import Hero from '../components/Hero'
import { stagger, item } from '../components/Motion'
import { Reveal, money, useShop } from '../App'

const picks = ['nitro', 'flat-white', 'oat-latte', 'mocha', 'tonic', 'bake-box']

export default function Home() {
  const { menu, add } = useShop()
  const [locs, setLocs] = useState([])
  useEffect(() => { fetch('/api/locations').then(r => r.json()).then(setLocs).catch(() => setLocs([])) }, [])
  const items = picks.map(id => menu.find(m => m.id === id)).filter(Boolean)
  return (
    <>
      <Hero />

      <section className="section">
        <div className="container">
          <div className="head-split">
            <h2>What we pour all day</h2>
            <Link className="link" to="/menu">See the full menu</Link>
          </div>
          <motion.div className="picks" variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }}>
            {items.map(m => (
              <motion.article key={m.id} variants={item} className="pick">
                <div className="pick-img"><img src={`/img/${m.img}`} alt={m.name} width="800" height="1000" loading="lazy" /><span className="pick-curtain" aria-hidden="true" /></div>
                <div className="pick-body">
                  <h3>{m.name}</h3>
                  <p>{m.desc}</p>
                  <div className="row">
                    <span className="price num">{money(m.price)}</span>
                    <button type="button" className="btn small ghost-dark" onClick={() => add(m)}>Add to order</button>
                  </div>
                </div>
              </motion.article>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="section well">
        <div className="container room">
          <img className="room-img" src="/img/interior.jpg" alt="Long oak tables inside the Pearl District café" width="1600" height="1067" loading="lazy" />
          <Reveal className="room-copy">
            <h2>A third place, made of oak and ember</h2>
            <p>Long oak tables, warm light and a playlist we argue about weekly. Stay for one cup or the whole afternoon.</p>
            <Link className="btn ghost-dark" to="/story">Read our story</Link>
          </Reveal>
        </div>
      </section>

      <section className="section night">
        <div className="container">
          <div className="head-split">
            <h2>Three cafés in Portland</h2>
            <Link className="link" to="/visit">See them on the map</Link>
          </div>
          <table className="hours">
            <thead><tr><th scope="col">Café</th><th scope="col">Address</th><th scope="col">Hours</th><th scope="col"><span className="visually-hidden">Directions</span></th></tr></thead>
            <tbody>
              {locs.map(l => (
                <tr key={l.id}>
                  <th scope="row">{l.name}</th>
                  <td>{l.address}</td>
                  <td>{l.hours}</td>
                  <td><a className="link" href={`https://www.google.com/maps/search/${encodeURIComponent(l.address + ' Portland OR')}`} target="_blank" rel="noreferrer">Directions</a></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
