import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersReducedMotion } from './motion'
import { scrambleIn } from './typewriter'

gsap.registerPlugin(ScrollTrigger)

export function initReveals() {
  if (prefersReducedMotion) {
    gsap.set('.reveal', { opacity: 1 })
    return
  }

  // Section titles decrypt on every entry (either direction)
  document.querySelectorAll<HTMLElement>('[data-decrypt]').forEach((el) => {
    const run = () => {
      if (el.dataset.scrambling) return
      el.dataset.scrambling = '1'
      scrambleIn(el, 700)
      setTimeout(() => delete el.dataset.scrambling, 750)
    }
    ScrollTrigger.create({ trigger: el, start: 'top 85%', onEnter: run, onEnterBack: run })
  })

  // Operator badge lags behind scroll (parallax mid-layer between bg canvas and content)
  const badgeParallax = document.querySelector('.badge-parallax')
  if (badgeParallax) {
    gsap.fromTo(badgeParallax, { y: 0 }, {
      y: 90,
      ease: 'none',
      scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: 0.6 },
    })
  }

  // Workflow dot-grid drifts slower than the section content
  const wfCanvas = document.querySelector('.wf-canvas')
  if (wfCanvas) {
    gsap.fromTo(wfCanvas, { backgroundPosition: '0px 0px' }, {
      backgroundPosition: '0px 90px',
      ease: 'none',
      scrollTrigger: { trigger: '#workflows', start: 'top bottom', end: 'bottom top', scrub: 0.6 },
    })
  }

  // Experience timeline line draws as you scroll through the section
  const expLine = document.getElementById('exp-line')
  if (expLine) {
    gsap.fromTo(expLine, { scaleY: 0 }, {
      scaleY: 1,
      ease: 'none',
      scrollTrigger: { trigger: '#experience', start: 'top 65%', end: 'bottom 55%', scrub: 0.5 },
    })
  }

  // Volunteer branch draws in sequence: fork curve → lane → merge curve, dots pop as the line passes
  const branch = document.querySelector<HTMLElement>('.volunteer-branch')
  if (branch) {
    const curveTop = branch.querySelector<HTMLElement>('.branch-curve-top')!
    const line = branch.querySelector<HTMLElement>('.branch-line')!
    const curveBottom = branch.querySelector<HTMLElement>('.branch-curve-bottom')!
    const branchDot = branch.querySelector<HTMLElement>('.commit-dot-branch')
    const mergeDot = branch.querySelector<HTMLElement>('.commit-dot-merge')

    const tl = gsap.timeline({
      scrollTrigger: { trigger: branch, start: 'top 75%', end: 'bottom 40%', scrub: 0.5 },
    })
    tl.fromTo(curveTop, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.15, ease: 'none' })
      .fromTo(mergeDot, { scale: 0 }, { scale: 1, duration: 0.08, ease: 'back.out(2)' }, 0)
      .fromTo(line, { scaleY: 0, transformOrigin: 'top' }, { scaleY: 1, duration: 0.62, ease: 'none' }, 0.15)
      .fromTo(branchDot, { scale: 0 }, { scale: 1, duration: 0.08, ease: 'back.out(2)' }, 0.3)
      .fromTo(curveBottom, { clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0%)', duration: 0.15, ease: 'none' }, 0.77)
  }

  // Experience commits reveal one-by-one — each card triggers on its own viewport entry
  document.querySelectorAll<HTMLElement>('#experience .commit').forEach((c) => {
    gsap.fromTo(c, { opacity: 0, y: 34 }, {
      opacity: 1,
      y: 0,
      duration: 0.65,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: c,
        start: 'top 82%',
        toggleActions: 'play reverse restart reverse',
      },
    })
  })

  const groups = new Map<Element, HTMLElement[]>()
  document.querySelectorAll<HTMLElement>('.reveal').forEach((el) => {
    if (el.matches('#experience .commit')) return // handled individually above
    const section = el.closest('section') ?? document.body
    if (!groups.has(section)) groups.set(section, [])
    groups.get(section)!.push(el)
  })

  groups.forEach((els, section) => {
    gsap.fromTo(
      els,
      { opacity: 0, y: 28 },
      {
        opacity: 1,
        y: 0,
        duration: 0.7,
        ease: 'power3.out',
        stagger: 0.09,
        scrollTrigger: {
          trigger: section,
          start: 'top 78%',
          end: 'bottom 15%',
          // replay entering from either direction, reverse when leaving
          toggleActions: 'play reverse restart reverse',
        },
      },
    )
  })
}
