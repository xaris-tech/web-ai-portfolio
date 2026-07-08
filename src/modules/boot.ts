import { prefersReducedMotion } from './motion'

const BOOT_LINES = [
  '[ 0.000000 ] Initializing RANJO_VIDAD Core v1.0.42-STABLE...',
  '[ 0.452184 ] Loading agentic AI engines... [ OK ]',
  '[ 0.892110 ] Mounting OCR + n8n workflow pipelines... [ OK ]',
  '[ 1.201452 ] Establishing secure handshake with RANJO... [ OK ]',
  '[ 1.688201 ] Rendering interface modules...',
]

export function runBootSequence(): Promise<void> {
  const overlay = document.getElementById('boot-overlay')!
  const log = document.getElementById('boot-log')!
  const progress = document.getElementById('boot-progress')!

  if (prefersReducedMotion || sessionStorage.getItem('booted')) {
    overlay.remove()
    return Promise.resolve()
  }

  return new Promise((resolve) => {
    let done = false
    let lineIndex = 0
    let timer: ReturnType<typeof setTimeout>

    const finish = () => {
      if (done) return
      done = true
      clearTimeout(timer)
      sessionStorage.setItem('booted', '1')
      overlay.style.transition = 'transform 0.5s cubic-bezier(0.7, 0, 0.3, 1)'
      overlay.style.transform = 'translateY(-100%)'
      overlay.addEventListener('transitionend', () => overlay.remove(), { once: true })
      window.removeEventListener('keydown', finish)
      resolve()
    }

    const nextLine = () => {
      if (done) return
      if (lineIndex >= BOOT_LINES.length) {
        const p = document.createElement('p')
        p.className = 'text-white font-bold'
        p.textContent = 'ACCESS GRANTED. WELCOME TO RANJO_VIDAD.SYS'
        log.appendChild(p)
        timer = setTimeout(finish, 450)
        return
      }
      const p = document.createElement('p')
      const line = BOOT_LINES[lineIndex]
      if (line.includes('[ OK ]')) {
        p.append(line.replace(' [ OK ]', ' [ '))
        const ok = document.createElement('span')
        ok.style.color = '#22d3ee'
        ok.textContent = 'OK'
        p.appendChild(ok)
        p.append(' ]')
      } else {
        p.textContent = line
      }
      log.appendChild(p)
      lineIndex++
      progress.style.width = `${(lineIndex / (BOOT_LINES.length + 1)) * 100}%`
      progress.style.transition = 'width 0.3s ease'
      timer = setTimeout(nextLine, 260 + Math.random() * 220)
    }

    overlay.addEventListener('click', finish)
    window.addEventListener('keydown', finish)
    nextLine()
  })
}
