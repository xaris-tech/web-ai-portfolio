import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersReducedMotion } from './motion'

gsap.registerPlugin(ScrollTrigger)

export function initCounters() {
  document.querySelectorAll<HTMLElement>('.metric-card').forEach((card) => {
    const num = card.querySelector<HTMLElement>('[data-count]')!
    const bar = card.querySelector<HTMLElement>('[data-bar]')!
    const label = card.querySelector<HTMLElement>('.metric-label')!
    const target = Number(num.dataset.count)
    const barWidth = Number(bar.dataset.bar)

    if (prefersReducedMotion) {
      num.textContent = String(target)
      bar.style.width = `${barWidth}%`
      return
    }

    const play = () => {
      const counter = { value: 0 }
      gsap.to(counter, {
        value: target,
        duration: 1.4,
        ease: 'power2.out',
        onUpdate: () => { num.textContent = String(Math.round(counter.value)) },
        onComplete: () => label.classList.add('glitch-once'),
      })
      gsap.fromTo(bar, { width: 0 }, { width: `${barWidth}%`, duration: 1.4, ease: 'power2.out' })
    }

    const reset = () => {
      gsap.killTweensOf(bar)
      num.textContent = '0'
      bar.style.width = '0%'
      label.classList.remove('glitch-once')
    }

    ScrollTrigger.create({
      trigger: card,
      start: 'top 88%',
      end: 'bottom 5%',
      onEnter: play,
      onEnterBack: play,
      onLeave: reset,
      onLeaveBack: reset,
    })
  })
}
