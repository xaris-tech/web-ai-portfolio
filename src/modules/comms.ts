// Connect button → OPEN_COMMS dropdown: copy email/phone, link out to GitHub/LinkedIn
export function initComms() {
  const btn = document.getElementById('connect-btn') as HTMLButtonElement
  const panel = document.getElementById('comms-panel')!

  const open = () => {
    panel.hidden = false
    panel.classList.add('comms-open')
    btn.setAttribute('aria-expanded', 'true')
  }

  const close = () => {
    panel.hidden = true
    panel.classList.remove('comms-open')
    btn.setAttribute('aria-expanded', 'false')
  }

  btn.addEventListener('click', (e) => {
    e.stopPropagation()
    panel.hidden ? open() : close()
  })

  document.addEventListener('click', (e) => {
    if (!panel.hidden && !panel.contains(e.target as Node)) close()
  })

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) {
      close()
      btn.focus()
    }
  })

  panel.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((row) => {
    const value = row.querySelector<HTMLElement>('.comms-value')!
    const original = value.textContent
    let resetTimer: ReturnType<typeof setTimeout> | undefined

    row.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(row.dataset.copy!)
        value.textContent = '✓ copied!'
        value.classList.add('comms-copied')
      } catch {
        value.textContent = '✗ copy failed'
      }
      clearTimeout(resetTimer)
      resetTimer = setTimeout(() => {
        value.textContent = original
        value.classList.remove('comms-copied')
      }, 1200)
    })
  })
}
