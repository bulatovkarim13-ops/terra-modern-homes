import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)
export function motion() {
  const mm = gsap.matchMedia()
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const hero = document.querySelector('.hero')
    if (hero)
      gsap.to('.hero-world', {
        yPercent: 14,
        ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
      })
    gsap.utils.toArray<HTMLElement>('.reveal').forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight * 0.84) return
      gsap.from(el, {
        clipPath: 'inset(8% 0 0 0)',
        y: 26,
        opacity: 0.4,
        duration: 0.88,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 96%', once: true },
      })
    })
  })
  return () => mm.revert()
}
