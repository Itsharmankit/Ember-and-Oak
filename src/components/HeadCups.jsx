import { motion } from 'motion/react'
import { ease } from '../App'

// A row of our own cups standing in a page head. Decoration: the drinks are named in the page itself.
export default function HeadCups({ ids }) {
  return (
    <div className="head-cups" aria-hidden="true">
      {ids.map((id, n) => (
        <motion.img key={id} src={`/img/glass-${id}-cut.webp`} alt="" width="1024" height="1280"
          initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: n * 0.1, ease }} />
      ))}
    </div>
  )
}
