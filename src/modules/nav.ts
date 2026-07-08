export function initNav() {
  const topNav = document.getElementById('top-nav')!
  const links = [...document.querySelectorAll<HTMLAnchorElement>('.nav-link, .side-link')]
  const sections = [...document.querySelectorAll<HTMLElement>('main section[id]')]

  window.addEventListener('scroll', () => {
    topNav.classList.toggle('scrolled', window.scrollY > 40)
  }, { passive: true })

  const setActive = (id: string) => {
    links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${id}`))
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActive(entry.target.id)
      }
    },
    { rootMargin: '-40% 0px -55% 0px' },
  )
  sections.forEach((s) => observer.observe(s))
  setActive('home')

  document.getElementById('nav-terminal-btn')?.addEventListener('click', () => {
    document.getElementById('terminal')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    document.getElementById('terminal-input')?.focus({ preventScroll: true })
  })
}
