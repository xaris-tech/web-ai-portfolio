import gsap from 'gsap'
import { prefersReducedMotion } from './motion'

const GITHUB = 'https://github.com/xaris-tech'

const PRODUCTS = [
  {
    id: 'DEPL_0001',
    name: 'Liquidation_Scanner',
    tags: 'FLUTTER · OCR · AI',
    desc: 'Mobile OCR receipt recognition · AI audit parser · PDF/Excel export · analytics',
    shot: '/previews/liquidation-scanner.png',
  },
  {
    id: 'DEPL_0002',
    name: 'Ministry_Connect',
    tags: 'FLUTTER · OCR · GOOGLE APIS',
    desc: 'OCR form capture · AI handwriting recognition · Sheets logging · SMS & FB dispatch',
    shot: '/previews/ministry-connect.png',
  },
  {
    id: 'DEPL_0003',
    name: 'Compare_Cart',
    tags: 'PYTHON · VITE · REACT',
    desc: 'Amazon scraping · AI SEO titles & descriptions · price and review comparison',
    shot: '/previews/compare-cart.png',
  },
  {
    id: 'DEPL_0004',
    name: 'JobHunter_Agent',
    tags: 'AI AGENT · PLAYWRIGHT · LLM',
    desc: 'OnlineJobs.ph scraping · resume parsing · relevance scoring · cover letter generation',
    shot: '/previews/jobhunter-agent.png',
  },
  {
    id: 'DEPL_0005',
    name: 'Daily_Brief_Agent',
    tags: 'GOOGLE ADK · PYTHON · GOOGLE APIS',
    desc: 'Slack mentions + Gmail + Calendar → single AI morning brief, built with Google ADK',
    shot: '/previews/daily-brief-agent.png',
  },
  {
    id: 'DEPL_0006',
    name: 'Swift_Shelf',
    tags: 'FASTAPI · PYTHON · AI',
    desc: 'AI inventory & trend prediction · stock movement forecasts · restocking signals',
    shot: '/previews/swift-shelf.png',
  },
]

const CERTS = [
  { name: 'Google AI', issuer: 'GOOGLE / COURSERA · 7 COURSES', date: 'MAR 2026', img: '/certs/google-ai.jpg', pos: '50% 40%', url: 'https://www.coursera.org/account/accomplishments/specialization/H7EUIS22BY00' },
  { name: 'Google AI Essentials', issuer: 'GOOGLE / COURSERA · 5 COURSES', date: 'APR 2026', img: '/certs/ai-essentials.jpg', pos: '50% 40%', url: 'https://www.coursera.org/account/accomplishments/specialization/7Q009XBZLFL5' },
  { name: 'Google Prompting Essentials', issuer: 'GOOGLE / COURSERA', date: 'MAR 2026', img: '/certs/prompting-essentials.jpg', pos: '50% 40%', url: 'https://www.coursera.org/account/accomplishments/specialization/EP1EKICPCEZR' },
  { name: 'Deep Learning Specialization: Advanced AI', issuer: 'UDEMY · DATA SCIENCE ACADEMY', date: 'JAN 2026', img: '/certs/deep-learning.jpg', pos: '50% 32%', url: 'https://www.udemy.com/certificate/UC-b0401317-50a1-47ca-b514-a252c584a6bf/' },
  { name: 'NLP using Deep Learning', issuer: 'ANALYTICS VIDHYA', date: 'OCT 2025', img: '/certs/nlp-deep-learning.jpg', pos: '50% 42%', url: 'https://courses.analyticsvidhya.com/certificates/kpmdilv6de' },
  { name: 'Google Advanced Data Analytics', issuer: 'GOOGLE / COURSERA', date: '2025', img: '/certs/advanced-data-analytics.jpg', pos: '50% 40%', url: 'https://www.coursera.org/account/accomplishments/specialization/FVHDUEDFLFCN' },
  { name: 'Google Data Analytics', issuer: 'GOOGLE / COURSERA', date: '2025', img: '/certs/data-analytics.jpg', pos: '50% 40%', url: 'https://www.coursera.org/account/accomplishments/specialization/CFJ795SI21X0' },
]

const TOOLS = [
  { name: 'Claude Code', role: 'agentic coding' },
  { name: 'Opencode', role: 'agentic coding' },
  { name: 'n8n', role: 'workflow automation' },
  { name: 'Cursor', role: 'AI IDE' },
  { name: 'Openrouter', role: 'model gateway' },
  { name: 'Groq', role: 'fast inference' },
  { name: 'ADK', role: 'agent dev kit' },
]

const STACK = [
  { label: 'LANG', items: 'Python · JavaScript · C++ · Go', count: 4 },
  { label: 'WEB', items: 'HTML · CSS · React · Flutter', count: 4 },
  { label: 'DB', items: 'MySQL · Firebase · Firestore · Supabase', count: 4 },
  { label: 'DATA', items: 'Pandas · NumPy · scikit-learn · Jupyter · Excel', count: 5 },
  { label: 'OPS', items: 'Git · Docker · Google Cloud', count: 3 },
]

const TITLES: Record<string, string> = {
  products: 'deployments — 3 live',
  certs: 'credential wall — 7 verified',
  tools: 'node palette — ai tooling',
  stack: 'system monitor — tech stack',
}

const HINT_OPEN = '[ CLICK TO EXPAND ]'
const HINT_CLOSE = '[ CLICK TO COLLAPSE ]'

const el = (tag: string, cls: string, text?: string) => {
  const e = document.createElement(tag)
  e.className = cls
  if (text !== undefined) e.textContent = text
  return e
}

/* image with graceful placeholder */
const imgWithFallback = (src: string, alt: string, imgCls: string, phText: string, phHeight = '') => {
  const wrap = el('div', 'relative overflow-hidden')
  const img = document.createElement('img')
  img.src = src
  img.alt = alt
  img.loading = 'lazy'
  img.className = imgCls
  img.onerror = () => {
    img.remove()
    const ph = el(
      'div',
      `${imgCls} ${phHeight} flex items-center justify-center border border-dashed border-outline-variant bg-gradient-to-br from-surface-container to-surface-container-lowest`,
    )
    ph.appendChild(el('span', 'text-[9px] mono text-on-surface-variant/60 px-2 text-center whitespace-normal', phText))
    wrap.appendChild(ph)
  }
  wrap.appendChild(img)
  return wrap
}

/* ---------- products: deployment dashboard ---------- */
function renderProducts(body: HTMLElement) {
  const grid = el('div', 'grid grid-cols-1 md:grid-cols-3 gap-sm')
  PRODUCTS.forEach((p) => {
    const card = el('a', 'modal-row deploy-card block bg-surface-container-low border border-outline-variant rounded-lg overflow-hidden hover:border-primary transition-colors') as HTMLAnchorElement
    card.href = GITHUB
    card.target = '_blank'
    card.rel = 'noopener'

    const shotWrap = imgWithFallback(p.shot, `${p.name} screenshot`, 'w-full h-[110px] object-cover', '[ screenshot pending ]')
    const badge = el('span', 'absolute top-2 left-2 bg-surface-container-lowest/80 px-2 py-0.5 text-[9px] mono text-primary z-10', p.id)
    shotWrap.appendChild(badge)
    card.appendChild(shotWrap)

    const info = el('div', 'p-3')
    info.appendChild(el('div', 'text-white font-bold geist uppercase text-[14px] [overflow-wrap:break-word]', p.name))
    info.appendChild(el('div', 'text-on-surface-variant text-[9px] mono tracking-widest mt-1', p.tags))
    info.appendChild(el('p', 'text-on-surface-variant text-[11px] mt-2 leading-relaxed', p.desc))
    const foot = el('div', 'flex justify-between items-center mt-3 mono text-[10px]')
    foot.appendChild(el('span', 'text-success', '● LIVE'))
    foot.appendChild(el('span', 'text-accent-orange', 'VIEW →'))
    info.appendChild(foot)
    card.appendChild(info)
    grid.appendChild(card)
  })
  body.appendChild(grid)
}

/* ---------- certs: certificate wall, click to zoom preview ---------- */
function renderCerts(body: HTMLElement) {
  const grid = el('div', 'grid grid-cols-1 md:grid-cols-2 gap-sm')
  CERTS.forEach((c) => {
    const card = el('div', 'modal-row cert-card relative bg-surface-container-lowest border border-outline-variant rounded p-3 cursor-pointer transition-colors hover:border-primary')
    card.setAttribute('role', 'button')
    card.setAttribute('tabindex', '0')

    card.appendChild(el('div', 'cert-ribbon', '✓ VERIFIED'))

    const THUMB = 130
    const frame = el('div', 'cert-frame overflow-hidden')
    frame.style.height = `${THUMB}px`
    const imgWrap = imgWithFallback(c.img, `${c.name} certificate`, 'w-full object-cover rounded-[3px]', `[ certificate preview — drop image at ${c.img} ]`, 'h-[130px]')
    const thumbImg = imgWrap.querySelector('img')
    if (thumbImg) {
      thumbImg.style.height = `${THUMB}px`
      thumbImg.style.objectPosition = c.pos
    }
    frame.appendChild(imgWrap)
    card.appendChild(frame)

    card.appendChild(el('div', 'text-white font-semibold text-[13px] mt-2', c.name))
    const meta = el('div', 'flex justify-between mt-1 mono text-[9px] gap-2')
    meta.appendChild(el('span', 'text-on-surface-variant', c.issuer))
    meta.appendChild(el('span', 'text-primary shrink-0', c.date))
    card.appendChild(meta)
    const actions = el('div', 'flex justify-between items-center mt-1')
    actions.appendChild(el('div', 'zoom-hint text-[9px] mono text-primary/60', '▸ click to enlarge'))
    const verify = el('a', 'text-[9px] mono text-accent-orange hover:underline', 'VERIFY ↗') as HTMLAnchorElement
    verify.href = c.url
    verify.target = '_blank'
    verify.rel = 'noopener'
    verify.addEventListener('click', (e) => e.stopPropagation())
    actions.appendChild(verify)
    card.appendChild(actions)

    let open = false
    const toggle = () => {
      open = !open
      card.querySelector('.zoom-hint')!.textContent = open ? '▾ click to shrink' : '▸ click to enlarge'
      // zoomed: show the whole certificate; thumbnail: cropped title band
      if (thumbImg) thumbImg.style.height = open ? 'auto' : `${THUMB}px`
      if (prefersReducedMotion) {
        frame.style.height = open ? 'auto' : `${THUMB}px`
        return
      }
      gsap.killTweensOf(frame)
      if (open) {
        gsap.set(frame, { height: 'auto' })
        gsap.from(frame, { height: THUMB, duration: 0.35, ease: 'power2.out' })
      } else {
        gsap.to(frame, { height: THUMB, duration: 0.3, ease: 'power2.in' })
      }
    }
    card.addEventListener('click', toggle)
    card.addEventListener('keydown', (e) => {
      if ((e as KeyboardEvent).key === 'Enter' || (e as KeyboardEvent).key === ' ') {
        e.preventDefault()
        toggle()
      }
    })
    grid.appendChild(card)
  })
  body.appendChild(grid)
}

/* ---------- tools: n8n node palette ---------- */
function renderTools(body: HTMLElement) {
  const grid = el('div', 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-sm')
  TOOLS.forEach((t) => {
    const tile = el('div', 'modal-row node-tile bg-surface-container-low border border-outline-variant rounded-lg p-3 text-center')
    tile.appendChild(el('div', 'node-tile-dot mx-auto mb-2'))
    tile.appendChild(el('div', 'text-on-surface text-[11px] mono font-medium', t.name))
    tile.appendChild(el('div', 'text-on-surface-variant/60 text-[9px] mono mt-1', t.role))
    grid.appendChild(tile)
  })
  body.appendChild(grid)
  body.appendChild(el('p', 'modal-row text-on-surface-variant/60 text-[10px] mono mt-3', '» wired like the workflow section — every tool is a node in the pipeline'))
}

/* ---------- stack: system monitor ---------- */
function renderStack(body: HTMLElement) {
  const maxCount = Math.max(...STACK.map((r) => r.count))
  STACK.forEach((r) => {
    const row = el('div', 'modal-row mb-3')
    const head = el('div', 'flex justify-between items-baseline mono text-[11px] gap-2')
    head.appendChild(el('span', 'text-accent-orange font-bold w-12 shrink-0', r.label))
    head.appendChild(el('span', 'text-on-surface flex-1 text-right sm:text-left', r.items))
    head.appendChild(el('span', 'text-primary font-bold', String(r.count)))
    row.appendChild(head)
    const track = el('div', 'h-[9px] bg-surface-variant rounded-sm mt-1.5 overflow-hidden')
    const bar = el('div', 'stack-bar h-full')
    bar.dataset.width = String((r.count / maxCount) * 100)
    bar.style.width = '0%'
    track.appendChild(bar)
    row.appendChild(track)
    body.appendChild(row)
  })
  body.appendChild(el('p', 'modal-row text-on-surface-variant/60 text-[10px] mono mt-1', '» 20 technologies across 5 subsystems — all processes running'))

  if (prefersReducedMotion) {
    body.querySelectorAll<HTMLElement>('.stack-bar').forEach((b) => { b.style.width = `${b.dataset.width}%` })
  } else {
    gsap.to(body.querySelectorAll('.stack-bar'), {
      width: (_i, t) => `${(t as HTMLElement).dataset.width}%`,
      duration: 0.9,
      ease: 'power2.out',
      stagger: 0.08,
      delay: 0.2,
    })
  }
}

const RENDERERS: Record<string, (body: HTMLElement) => void> = {
  products: renderProducts,
  certs: renderCerts,
  tools: renderTools,
  stack: renderStack,
}

export function initMetricDrawer() {
  const drawer = document.getElementById('metric-drawer')!
  const title = document.getElementById('metric-drawer-title')!
  const body = document.getElementById('metric-drawer-body')!
  const closeBtn = document.getElementById('metric-drawer-close')!
  const cards = [...document.querySelectorAll<HTMLElement>('[data-metric]')]

  let activeKey: string | null = null

  const setHints = () => {
    cards.forEach((card) => {
      const hint = card.querySelector<HTMLElement>('.metric-hint')
      const isActive = card.dataset.metric === activeKey
      card.classList.toggle('metric-active', isActive)
      if (hint) hint.textContent = isActive ? HINT_CLOSE : HINT_OPEN
    })
  }

  const openDrawer = (key: string) => {
    const fromHeight = drawer.clientHeight
    title.textContent = TITLES[key]
    body.innerHTML = ''
    RENDERERS[key](body)
    activeKey = key
    setHints()
    if (prefersReducedMotion) {
      drawer.style.height = 'auto'
      return
    }
    gsap.killTweensOf(drawer)
    gsap.set(drawer, { height: 'auto' })
    gsap.from(drawer, {
      height: fromHeight,
      duration: 0.45,
      ease: 'power3.out',
      onComplete: () => gsap.set(drawer, { height: 'auto' }),
    })
    gsap.fromTo(
      body.querySelectorAll('.modal-row'),
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.3, stagger: 0.06, delay: 0.1, ease: 'power2.out' },
    )
  }

  const closeDrawer = () => {
    activeKey = null
    setHints()
    if (prefersReducedMotion) {
      drawer.style.height = '0'
      return
    }
    gsap.killTweensOf(drawer)
    gsap.to(drawer, { height: 0, duration: 0.35, ease: 'power2.in' })
  }

  const toggle = (key: string) => {
    if (activeKey === key) closeDrawer()
    else openDrawer(key)
  }

  cards.forEach((card) => {
    const key = card.dataset.metric!
    card.addEventListener('click', () => toggle(key))
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        toggle(key)
      }
    })
  })

  closeBtn.addEventListener('click', closeDrawer)
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && activeKey) closeDrawer()
  })
}
