import { prefersReducedMotion } from './motion'

export function initCardTilt() {
  if (prefersReducedMotion || !window.matchMedia('(pointer: fine)').matches) return

  document.querySelectorAll<HTMLElement>('.project-card').forEach((card) => {
    let raf = 0

    card.addEventListener('pointermove', (e) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const rect = card.getBoundingClientRect()
        const px = (e.clientX - rect.left) / rect.width - 0.5
        const py = (e.clientY - rect.top) / rect.height - 0.5
        card.style.transform = `perspective(800px) rotateY(${px * 8}deg) rotateX(${-py * 8}deg) translateY(-2px)`
      })
    })

    card.addEventListener('pointerleave', () => {
      cancelAnimationFrame(raf)
      card.style.transition = 'transform 0.4s ease'
      card.style.transform = ''
      setTimeout(() => { card.style.transition = '' }, 400)
    })
  })
}
