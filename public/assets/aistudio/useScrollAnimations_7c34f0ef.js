import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { scrollState } from '../store/scrollState'

gsap.registerPlugin(ScrollTrigger)

/**
 * Drives two things from scroll position:
 *  1. scrollState (read every frame by the three.js scene — pouch exit,
 *     bean explosion) via scrubbed ScrollTriggers between sections.
 *  2. A restrained fade/rise-in for elements marked [data-reveal], played
 *     once as each section enters view.
 *
 * Respects prefers-reduced-motion: scroll-linked scrubbing still tracks
 * position (it's a direct response to the user's own scroll, not
 * autoplay), but the one-off reveal animation is skipped in favour of
 * the final state applied instantly.
 */
export function useScrollAnimations() {
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: '#hero',
        start: 'top top',
        endTrigger: '#experience',
        end: 'top top',
        scrub: true,
        onUpdate: (self) => {
          scrollState.heroToExperience = self.progress
        },
      })

      ScrollTrigger.create({
        trigger: '#experience',
        start: 'top top',
        endTrigger: '#store',
        end: 'top top',
        scrub: true,
        onUpdate: (self) => {
          scrollState.experienceToStore = self.progress
        },
      })

      const revealTargets = gsap.utils.toArray('[data-reveal]')
      revealTargets.forEach((el) => {
        if (reduceMotion) {
          gsap.set(el, { opacity: 1, y: 0 })
          return
        }
        gsap.fromTo(
          el,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 85%',
              toggleActions: 'play none none none',
            },
          }
        )
      })
    })

    return () => ctx.revert()
  }, [])
}
