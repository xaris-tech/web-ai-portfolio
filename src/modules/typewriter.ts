import { prefersReducedMotion } from './motion'

const ROLES = [
  'AI_AGENTIC_ENGINEER',
  'AI_SPECIALIST',
  'N8N_WORKFLOW_BUILDER',
  'BACKEND_DEVELOPER',
  'FLUTTER_DEVELOPER',
  'PROMPT_ENGINEER',
  'OCR_PIPELINE_ARCHITECT',
  'FULLSTACK_DEVELOPER',
]

export function initTypewriter() {
  const el = document.getElementById('role-typewriter')
  if (!el || prefersReducedMotion) return

  let roleIndex = 0
  let charIndex = ROLES[0].length
  let deleting = true

  const tick = () => {
    const word = ROLES[roleIndex]
    charIndex += deleting ? -1 : 1
    el.textContent = word.substring(0, charIndex)

    let delay = deleting ? 40 : 75
    if (!deleting && charIndex === word.length) {
      deleting = true
      delay = 2600
    } else if (deleting && charIndex === 0) {
      deleting = false
      roleIndex = (roleIndex + 1) % ROLES.length
      delay = 400
    }
    setTimeout(tick, delay)
  }

  setTimeout(tick, 3000)
}

const SCRAMBLE_CHARS = '!<>-_\\/[]{}—=+*^?#$%&'

export function scrambleIn(el: HTMLElement, duration = 900) {
  if (prefersReducedMotion) return
  const target = el.textContent ?? ''
  const start = performance.now()

  const frame = (now: number) => {
    const t = Math.min((now - start) / duration, 1)
    const settled = Math.floor(t * target.length)
    let out = target.slice(0, settled)
    for (let i = settled; i < target.length; i++) {
      out += target[i] === ' ' ? ' ' : SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)]
    }
    el.textContent = out
    if (t < 1) requestAnimationFrame(frame)
    else el.textContent = target
  }
  requestAnimationFrame(frame)
}
