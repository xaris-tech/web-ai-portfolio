import { prefersReducedMotion } from './motion'

const PHOTOS = Array.from({ length: 8 }, (_, i) => `/id-photos/photo-0${i + 1}.jpg`)
const INTERVAL = 4000

export function initBadgeSlideshow() {
  const img = document.getElementById('badge-photo') as HTMLImageElement | null
  const counter = document.getElementById('badge-photo-counter')
  const badge = document.getElementById('operator-badge')
  if (!img || !badge) return
  if (prefersReducedMotion) return

  let index = 0
  let paused = false
  let timer: ReturnType<typeof setInterval>

  // preload so swaps never flash blank
  PHOTOS.forEach((src) => { new Image().src = src })

  const next = () => {
    if (paused || document.hidden) return
    index = (index + 1) % PHOTOS.length
    img.classList.add('photo-glitch')
    setTimeout(() => {
      img.src = PHOTOS[index]
      if (counter) counter.textContent = `${index + 1}/${PHOTOS.length}`
    }, 180) // swap mid-glitch so the cut hides the load
    setTimeout(() => img.classList.remove('photo-glitch'), 450)
  }

  timer = setInterval(next, INTERVAL)

  badge.addEventListener('pointerenter', () => { paused = true })
  badge.addEventListener('pointerleave', () => { paused = false })

  document.addEventListener('visibilitychange', () => {
    clearInterval(timer)
    if (!document.hidden) timer = setInterval(next, INTERVAL)
  })
}
