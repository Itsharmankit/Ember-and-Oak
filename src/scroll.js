import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
let lenis = null

// Lenis smooth scroll, driven by GSAP's ticker so ScrollTrigger stays in sync. Off under reduced motion.
export function useSmoothScroll(path) {
  useEffect(() => {
    if (calm()) return
    lenis = new Lenis({ autoRaf: false, lerp: 0.1 })
    lenis.on('scroll', ScrollTrigger.update)
    const tick = t => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    // Async content (menu, cafés, images) changes page height: re-measure the triggers.
    const refresh = gsap.delayedCall(0.2, () => ScrollTrigger.refresh()).pause()
    const ro = new ResizeObserver(() => refresh.restart(true))
    ro.observe(document.body)
    return () => { ro.disconnect(); refresh.kill(); gsap.ticker.remove(tick); lenis.destroy(); lenis = null }
  }, [])
  useEffect(() => { lenis ? lenis.scrollTo(0, { immediate: true }) : window.scrollTo(0, 0) }, [path])
}

// Scroll-linked effects for the current page. Mounted inside each route, so they rebuild on navigation,
// and again when `ready` changes (the menu arrives after first paint and adds the pick cards).
export function ScrollFx({ ready }) {
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const scrub = (el, from, to, trigger = el, start = 'top bottom', end = 'bottom top') =>
        gsap.fromTo(el, from, { ...to, ease: 'none', scrollTrigger: { trigger, start, end, scrub: true } })

      // Home hero: the cup lifts and shrinks away as you scroll out.
      gsap.utils.toArray('.hero-stage').forEach(el => scrub(el, { y: 0, scale: 1 }, { y: -120, scale: 0.85 }, '.hero', 'top top'))
      gsap.utils.toArray('.hero-info').forEach(el => scrub(el, { y: 0 }, { y: -60 }, '.hero', 'top top'))
      // Story hero: the beans drift slower than the page.
      gsap.utils.toArray('.story-hero img').forEach(el => scrub(el, { yPercent: 0, scale: 1.12 }, { yPercent: 12, scale: 1.12 }, '.story-hero', 'top top'))
      // Home picks: each card tips up off its bottom edge like a menu card set on the table, one column after another.
      const picks = gsap.utils.toArray('.pick')
      picks.forEach(card => {
        const col = Math.round((card.offsetLeft - picks[0].offsetLeft) / card.offsetWidth) // 3 columns on desktop, 2 on phones
        gsap.fromTo(card, { rotateX: -38, y: 70, opacity: 0, transformPerspective: 1000, transformOrigin: '50% 100%' },
          { rotateX: 0, y: 0, opacity: 1, ease: 'power2.out', scrollTrigger: { trigger: card, start: `top ${96 - col * 5}%`, end: `top ${60 - col * 5}%`, scrub: true } })
      })
      // Big room photos: gentle parallax.
      gsap.utils.toArray('.room-img').forEach(el => scrub(el, { y: 60 }, { y: -60 }))
      // Story chapters: a line draws across as you read from the first café to the third.
      gsap.utils.toArray('.chapters-line').forEach(el => scrub(el, { scaleX: 0 }, { scaleX: 1 }, '.chapters', 'top 85%', 'bottom 60%'))
      // Visit hello card floats up a little faster than the text.
      gsap.utils.toArray('.hello').forEach(el => scrub(el, { y: 0 }, { y: -50 }, '.page-head', 'top top'))
      // Footer wordmark rises into place.
      gsap.utils.toArray('.footer-mast').forEach(el => scrub(el, { yPercent: 40, opacity: 0.2 }, { yPercent: 0, opacity: 1 }, '.footer', 'top bottom', 'bottom bottom'))
    })
  }, { dependencies: [ready], revertOnUpdate: true })
  return null
}
