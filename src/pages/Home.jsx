import { Link } from 'react-router-dom'
import Hero from '../components/Hero'
import { LoadState, mapsUrl, Reveal, money, useShop } from '../App'

const picks = ['nitro', 'flat-white', 'oat-latte', 'mocha', 'tonic', 'bake-box']

export default function Home() {
  const { menu, locs, add } = useShop()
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
          <LoadState />
          <div className="picks">
            {items.map(m => (
              <article key={m.id} className="pick" style={{ backgroundColor: `var(--drink-${m.id})` }}>
                <div className="pick-img"><img src={`/img/${m.img}`} alt={m.name} width="800" height="1000" loading="lazy" /></div>
                <div className="pick-body">
                  <h3>{m.name}</h3>
                  <p>{m.desc}</p>
                  <div className="row">
                    <span className="price num">{money(m.price)}</span>
                    <button type="button" className="btn small" onClick={() => add(m)} aria-label={`Add ${m.name} to order`}>Add to order</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section room-section">
        <div className="container room wide">
          <div className="frame"><img className="room-img" src="/img/interior.webp" alt="Long oak tables inside the Pearl District café" width="1600" height="1067" loading="lazy" /></div>
          <Reveal className="room-copy">
            <h2>A third place, made of oak and ember</h2>
            <p>Long oak tables, warm light and a playlist we argue about weekly. Stay for one cup or the whole afternoon.</p>
            <Link className="btn ghost" to="/story">Read our story</Link>
          </Reveal>
        </div>
      </section>

      <section className="section field" style={{ '--field': 'var(--drink-flat-white)' }}>
        <div className="container">
          <div className="head-split">
            <h2>Three cafés in Portland</h2>
            <Link className="link" to="/visit">See them on the map</Link>
          </div>
          {locs.length > 0 && <table className="hours">
            <thead><tr><th scope="col">Café</th><th scope="col">Address</th><th scope="col">Hours</th><th scope="col"><span className="visually-hidden">Directions</span></th></tr></thead>
            <tbody>
              {locs.map(l => (
                <tr key={l.id}>
                  <th scope="row">{l.name}</th>
                  <td>{l.address}</td>
                  <td>{l.hours}</td>
                  <td><a className="link" href={mapsUrl(l.address)} target="_blank" rel="noreferrer">Directions</a></td>
                </tr>
              ))}
            </tbody>
          </table>}
        </div>
      </section>
    </>
  )
}
