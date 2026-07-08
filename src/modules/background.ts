import { prefersReducedMotion } from './motion'

interface Particle {
  x: number
  y: number
  speed: number
  length: number
  opacity: number
  depth: number // scroll-parallax factor — deeper streams lag more
}

export function initBackground() {
  const canvas = document.getElementById('bg-canvas') as HTMLCanvasElement
  const glow = document.getElementById('cursor-glow')!

  if (prefersReducedMotion) {
    canvas.remove()
    glow.remove()
    return
  }

  const ctx = canvas.getContext('2d')!
  const dpr = Math.min(window.devicePixelRatio, 2)
  let width = 0
  let height = 0
  let particles: Particle[] = []
  let rafId = 0
  let visible = true

  const resize = () => {
    width = window.innerWidth
    height = window.innerHeight
    canvas.width = width * dpr
    canvas.height = height * dpr
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const count = Math.floor((width * height) / 22000)
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      speed: 0.3 + Math.random() * 0.9,
      length: 8 + Math.random() * 24,
      opacity: 0.05 + Math.random() * 0.15,
      depth: 0.06 + Math.random() * 0.22,
    }))
  }

  const GRID = 48
  const draw = () => {
    ctx.clearRect(0, 0, width, height)

    // Faint grid, slight scroll parallax
    const offset = (window.scrollY * 0.15) % GRID
    ctx.strokeStyle = 'rgba(60, 73, 76, 0.18)'
    ctx.lineWidth = 1
    ctx.beginPath()
    for (let x = 0; x <= width; x += GRID) {
      ctx.moveTo(x, 0)
      ctx.lineTo(x, height)
    }
    for (let y = -offset; y <= height; y += GRID) {
      ctx.moveTo(0, y)
      ctx.lineTo(width, y)
    }
    ctx.stroke()

    // Falling data streams — each lags scroll by its depth, so layers separate
    const scroll = window.scrollY
    for (const p of particles) {
      const py = (((p.y - scroll * p.depth) % height) + height) % height
      ctx.strokeStyle = `rgba(34, 211, 238, ${p.opacity})`
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(p.x, py)
      ctx.lineTo(p.x, py + p.length)
      ctx.stroke()
      p.y += p.speed
      if (p.y > height * 2) {
        p.y = -p.length
        p.x = Math.random() * width
      }
    }

    if (visible) rafId = requestAnimationFrame(draw)
  }

  resize()
  window.addEventListener('resize', resize)
  rafId = requestAnimationFrame(draw)

  document.addEventListener('visibilitychange', () => {
    visible = !document.hidden
    if (visible) rafId = requestAnimationFrame(draw)
    else cancelAnimationFrame(rafId)
  })

  // Cursor glow (fine pointers only)
  if (window.matchMedia('(pointer: fine)').matches) {
    let glowRaf = 0
    window.addEventListener('pointermove', (e) => {
      cancelAnimationFrame(glowRaf)
      glowRaf = requestAnimationFrame(() => {
        glow.style.left = `${e.clientX}px`
        glow.style.top = `${e.clientY}px`
        glow.style.opacity = '1'
      })
    })
    document.addEventListener('pointerleave', () => { glow.style.opacity = '0' })
  }
}
