import { useEffect, useRef, useState } from 'react'
import { animate, motion, useInView } from 'motion/react'

const ease = [0.22, 1, 0.36, 1]

// Heading whose lines slide up from behind a mask, one after another. Lines split on "\n".
export function Title({ as = 'h2', children, delay = 0, className }) {
  const Tag = as
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  return (
    <Tag ref={ref} className={className}>
      {children.split('\n').map((line, n) => (
        <span className="line" key={n}>
          <motion.span initial={{ y: '110%' }} animate={inView ? { y: 0 } : {}} transition={{ duration: 1, delay: delay + n * 0.1, ease }}>
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  )
}

// Full, uncropped image that wipes open from the bottom when it enters view.
export function RevealImage({ src, alt, className = '' }) {
  // The observed box is never clipped itself (a fully clipped element can't be seen "in view"); its inner layer is.
  return (
    <motion.div className={`reveal-img ${className}`} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }}>
      <motion.div className="reveal-clip" variants={{ hidden: { clipPath: 'inset(100% 0% 0% 0%)' }, show: { clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 1.2, ease } } }}>
        <img src={src} alt={alt} loading="lazy" />
      </motion.div>
    </motion.div>
  )
}

// Counts up to a number like "1.2M" or "48h" once it is on screen.
export function CountUp({ value }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const [, num, suffix] = value.match(/^([\d.]+)(.*)$/)
  const decimals = num.includes('.') ? 1 : 0
  const [shown, setShown] = useState((0).toFixed(decimals))
  useEffect(() => {
    if (!inView) return
    const c = animate(0, Number(num), { duration: 1.8, ease, onUpdate: v => setShown(v.toFixed(decimals)) })
    return () => c.stop()
  }, [inView, num, decimals])
  return <strong ref={ref}>{shown}{suffix}</strong>
}

// Children fade up one after another when the group enters view.
export const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } }
export const item = { hidden: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease } } }
