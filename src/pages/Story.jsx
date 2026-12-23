import { Link } from 'react-router-dom'
import { Reveal } from '../App'

// Owner to confirm: the order the cafés opened in and the wording of each chapter.
const chapters = [
  ['One room in the Pearl', 'It began with a single café on Roaster Lane, a secondhand roaster in the back and a handful of regulars who came every morning.', 'latte.webp', 'A barista pouring latte art behind the counter'],
  ['A second door on Alberta', 'When the morning line ran out the door, we opened on Alberta Street: more tables, the same beans.', 'cafe-alberta.webp', 'The Alberta Arts café with its brick wall and window seats'],
  ['Now three, with Hawthorne', 'Hawthorne came next. Three cafés, one roaster.', 'cafe-hawthorne.webp', 'The Hawthorne café counter'],
]

const steps = [
  ['Source', 'We buy direct from the farms.'],
  ['Roast', 'Small 12 kg batches on our 1962 Probat, never burnt.'],
  ['Pour', 'Beans rest 48 hours, then get dialled in every morning.'],
]

export default function Story() {
  return (
    <>
      <section className="story-hero">
        <div className="container story-hero-copy">
          <h1>From farm to ember.</h1>
          <p className="lead">We started in 2014 with a secondhand roaster and one rule: know every farmer by name.</p>
        </div>
        <div className="container">
          <div className="frame"><img src="/img/beans.webp" alt="Freshly roasted coffee beans" width="1600" height="1220" fetchPriority="high" /></div>
        </div>
      </section>

      <section className="section field" style={{ '--field': 'var(--drink-tonic)' }}>
        <div className="container">
          <h2>Three steps, no shortcuts</h2>
          <Reveal as="ol" className="steps">
            {steps.map(([t, d]) => (
              <li key={t}><h3>{t}</h3><p>{d}</p></li>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container room flip">
          <div className="frame"><img className="room-img" src="/img/barista.webp" alt="A barista pouring latte art" width="1200" height="1500" loading="lazy" /></div>
          <Reveal className="room-copy">
            <p className="statement">We taste every batch before it reaches your cup.</p>
            <Link className="btn" to="/visit">Visit a café</Link>
          </Reveal>
        </div>
      </section>

      <section className="section field" style={{ '--field': 'var(--drink-nitro)' }}>
        <div className="container">
          <h2>One café became three</h2>
          <div className="chapters-line" aria-hidden="true" />
          <Reveal as="ol" className="chapters">
            {chapters.map(([t, d, img, alt]) => (
              <li key={t}>
                <img src={`/img/${img}`} alt={alt} width="1200" height="900" loading="lazy" />
                <h3>{t}</h3>
                <p>{d}</p>
              </li>
            ))}
          </Reveal>
        </div>
      </section>
    </>
  )
}
