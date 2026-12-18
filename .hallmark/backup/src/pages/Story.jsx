import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'motion/react'
import { Title, RevealImage, CountUp } from '../components/Motion'
import { Reveal, ease } from '../App'

const steps = [
  ['Source', 'Direct trade with 14 farms. We pay 40% above fair-trade.'],
  ['Roast', 'Small 12kg batches on our 1962 Probat — never burnt.'],
  ['Pour', 'Beans rest 48 hours, then get dialled in every morning.'],
]
const quote = 'We taste every single batch before it ever reaches your cup.'

export default function Story() {
  const hero = useRef(null)
  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] })
  const imgY = useTransform(scrollYProgress, [0, 1], ['0%', '25%'])
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.05, 1.2])
  const copyY = useTransform(scrollYProgress, [0, 1], ['0%', '-40%'])

  return (
    <>
      <section className="story-hero" ref={hero}>
        <motion.img src="/img/beans.jpg" alt="Freshly roasted coffee beans" style={{ y: imgY, scale: imgScale }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2 }} />
        <motion.div className="story-hero-copy" style={{ y: copyY }}>
          <Reveal><p className="eyebrow">Our story</p></Reveal>
          <h1>
            <span className="line"><motion.span initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 1, delay: 0.2, ease }}>From farm to <em>ember.</em></motion.span></span>
          </h1>
          <Reveal delay={0.4}><p className="lead">We started in 2014 with a secondhand roaster and one rule: know every farmer by name.</p></Reveal>
        </motion.div>
      </section>

      <section className="section dark steps">
        <Title>{'Three steps.\nNo shortcuts.'}</Title>
        {steps.map(([t, d], n) => (
          <motion.div key={t} className="step" initial="hidden" whileInView="show" viewport={{ once: true, margin: '-80px' }}>
            <motion.span className="step-line" variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1, transition: { duration: 1.2, ease } } }} />
            <motion.span className="step-n" variants={{ hidden: { opacity: 0, x: -40 }, show: { opacity: 1, x: 0, transition: { duration: 0.9, delay: 0.15, ease } } }}>0{n + 1}</motion.span>
            <motion.div variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.9, delay: 0.3, ease } } }}>
              <h3>{t}</h3><p className="muted">{d}</p>
            </motion.div>
          </motion.div>
        ))}
      </section>

      <section className="split">
        <RevealImage className="split-img" src="/img/barista.jpg" alt="Head roaster pouring latte art" />
        <div className="split-copy">
          <motion.blockquote initial="hidden" whileInView="show" viewport={{ once: true }} variants={{ show: { transition: { staggerChildren: 0.05 } } }}>
            {`“${quote}”`.split(' ').map((w, n) => (
              <motion.span key={n} variants={{ hidden: { opacity: 0.12 }, show: { opacity: 1, transition: { duration: 0.5 } } }}>{w} </motion.span>
            ))}
          </motion.blockquote>
          <Reveal delay={0.3}><p className="eyebrow">— Maya Chen, head roaster</p></Reveal>
          <div className="stats">
            {[['14', 'partner farms'], ['3', 'cafés'], ['48h', 'bean rest'], ['1.2M', 'cups poured']].map(([v, l], n) => (
              <Reveal key={l} delay={n * 0.08}><CountUp value={v} /><span>{l}</span></Reveal>
            ))}
          </div>
          <Reveal delay={0.2}><Link className="btn" to="/visit">Visit a café</Link></Reveal>
        </div>
      </section>
    </>
  )
}
