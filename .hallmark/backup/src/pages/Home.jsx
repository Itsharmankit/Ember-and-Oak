import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import Hero from '../components/Hero'
import { Title, RevealImage, stagger, item } from '../components/Motion'
import { Reveal, money, useShop } from '../App'

const picks = ['nitro', 'flat-white', 'bake-box']

export default function Home() {
  const { menu, add } = useShop()
  const items = picks.map(id => menu.find(m => m.id === id)).filter(Boolean)
  return (
    <>
      <Hero />
      <div className="marquee" aria-hidden>
        <div>{Array(2).fill('Single origin ✦ Roasted in-house ✦ Oat milk on tap ✦ Open 7am–9pm ✦ ').join('')}</div>
      </div>

      <section className="section">
        <div className="section-head">
          <div><Reveal><p className="eyebrow">The lineup</p></Reveal><Title>Signature pours</Title></div>
          <Reveal delay={0.2}><Link className="link" to="/menu">See full menu →</Link></Reveal>
        </div>
        <motion.div className="cards" variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-80px' }}>
          {items.map(m => (
            <motion.article key={m.id} variants={item} className="card">
              <RevealImage className="card-img" src={`/img/${m.img}`} alt={m.name} />
              <div className="card-body">
                <h3>{m.name}</h3>
                <p className="muted">{m.desc}</p>
                <div className="row"><span className="price">{money(m.price)}</span><motion.button whileTap={{ scale: 0.85 }} className="add" aria-label={`Add ${m.name}`} onClick={() => add(m)}>+</motion.button></div>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </section>

      <section className="split dark">
        <RevealImage className="split-img" src="/img/interior.jpg" alt="Inside the Pearl District café" />
        <div className="split-copy">
          <Reveal><p className="eyebrow">The room</p></Reveal>
          <Title>{'A third place,\nmade of oak\n& ember.'}</Title>
          <Reveal delay={0.3}><p className="muted">Long oak tables, warm light and a playlist we argue about weekly. Stay for one cup or the whole afternoon.</p></Reveal>
          <Reveal delay={0.4}><Link className="btn ghost" to="/story">Read our story</Link></Reveal>
        </div>
      </section>
    </>
  )
}
