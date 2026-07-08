import { prefersReducedMotion } from './motion'

const START_TIME = Date.now()

type CommandFn = () => string[]

const XARIS_LOGO = `                                                                      ▓▓▓▓
 ▓▓▓▓▓▓   ▓▓▓▓▓▓       ▓▓▓▓▓▓▓▓       ▓▓▓▓▓▓▓▓▓▓▓▓▓▓    ▓▓▓▓▓     ▓▓▓▓▓▓▓▓▓▓▓▓
  ▓▓▓▓▓▓ ▓▓▓▓▓▓        ▓▓▓▓▓▓▓▓       ▓▓▓▓▓    ▓▓▓▓▓▓   ▓▓▓▓▓    ▓▓▓▓▓   ▓▓▓▓▓▓
    ▓▓▓▓▓▓▓▓▓▓        ▓▓▓▓▓▓▓▓▓▓      ▓▓▓▓▓    ▓▓▓▓▓▓   ▓▓▓▓▓    ▓▓▓▓▓▓▓▓
     ▓▓▓▓▓▓▓▓        ▓▓▓▓▓  ▓▓▓▓▓     ▓▓▓▓▓▓▓▓▓▓▓▓▓▓    ▓▓▓▓▓     ▓▓▓▓▓▓▓▓▓▓▓▓
    ▓▓▓▓▓▓▓▓▓       ▓▓▓▓▓   ▓▓▓▓▓     ▓▓▓▓▓▓▓▓▓▓▓       ▓▓▓▓▓        ▓▓▓▓▓▓▓▓▓▓
   ▓▓▓▓▓▓▓▓▓▓▓      ▓▓▓▓▓▓▓▓▓▓▓▓▓▓    ▓▓▓▓▓  ▓▓▓▓▓▓▓    ▓▓▓▓▓   ▓▓▓▓▓     ▓▓▓▓▓
  ▓▓▓▓▓   ▓▓▓▓▓▓   ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓   ▓▓▓▓▓   ▓▓▓▓▓▓▓   ▓▓▓▓▓   ▓▓▓▓▓▓▓  ▓▓▓▓▓▓
▓▓▓▓▓▓     ▓▓▓▓▓▓ ▓▓▓▓▓       ▓▓▓▓▓▓  ▓▓▓▓▓    ▓▓▓▓▓▓▓  ▓▓▓▓▓     ▓▓▓▓▓▓▓▓▓▓▓▓`

// Inline color tokens: [[w:...]] white, [[o:...]] orange, [[d:...]] dim, [[g:...]] green, [[c:...]] bright cyan
const COMMANDS: Record<string, CommandFn> = {
  help: () => [
    '[[d:Available commands:]]',
    '  [[o:whoami]]      [[d:→]] operator profile',
    '  [[o:projects]]    [[d:→]] list shipped projects',
    '  [[o:skills]]      [[d:→]] dump capability matrix',
    '  [[o:experience]]  [[d:→]] work history',
    '  [[o:certs]]       [[d:→]] certifications',
    '  [[o:xaris]]       [[d:→]] [[w:★ the venture (start here)]]',
    '  [[o:contact]]     [[d:→]] open comms channels',
    '  [[o:uptime]]      [[d:→]] session uptime',
    '  [[o:clear]]       [[d:→]] clear terminal',
  ],
  whoami: () => [
    '[[w:Ranjo B. Vidad]] [[d:—]] [[o:AI Agentic Engineer]]',
    '[[d:ROLE  →]] [[w:Software Engineer, Custom Services & R&D in Agentic AI]] [[d:@]] [[o:Wizy Software Labs]]',
    '[[d:EDU   →]] BS Computer Engineering, [[w:Cavite State University]] [[d:(2022–2026)]]',
    '[[d:FOCUS →]] agentic AI [[d:·]] OCR pipelines [[d:·]] n8n workflow automation',
    '[[o:MOTTO →]] [[w:if it happens twice, it gets automated.]]',
  ],
  projects: () => [
    '[[d:DEPL_ID:]] [[o:0001]]  [[w:Liquidation_Scanner]]  [[d:[FLUTTER/OCR/AI]]]          [[d:status:]] [[g:SHIPPED]]',
    '[[d:DEPL_ID:]] [[o:0002]]  [[w:Ministry_Connect]]     [[d:[FLUTTER/OCR/GOOGLE_APIS]]] [[d:status:]] [[g:SHIPPED]]',
    '[[d:DEPL_ID:]] [[o:0003]]  [[w:Compare_Cart]]         [[d:[PYTHON/VITE/REACT]]]       [[d:status:]] [[g:SHIPPED]]',
    '[[d:DEPL_ID:]] [[o:0004]]  [[w:JobHunter_Agent]]      [[d:[AI_AGENT/PLAYWRIGHT/LLM]]] [[d:status:]] [[g:SHIPPED]]',
    '[[d:DEPL_ID:]] [[o:0005]]  [[w:Daily_Brief_Agent]]    [[d:[GOOGLE_ADK/PYTHON]]]       [[d:status:]] [[g:SHIPPED]]',
    '[[d:DEPL_ID:]] [[o:0006]]  [[w:Swift_Shelf]]          [[d:[FASTAPI/PYTHON/AI]]]       [[d:status:]] [[g:SHIPPED]]',
    "[[d:scroll to]] [[c:/projects]] [[d:or type]] '[[o:contact]]' [[d:to reach out.]]",
  ],
  skills: () => [
    '[[o:AI TOOLS]]   [[d:→]] [[w:Opencode, Claude Code, n8n, Cursor, Openrouter, Groq, ADK]]',
    '[[o:LANG]]       [[d:→]] [[w:Python, JavaScript, C++, Go]]',
    '[[o:WEB/MOBILE]] [[d:→]] [[w:HTML, CSS, React, Flutter]]',
    '[[o:DATABASES]]  [[d:→]] [[w:MySQL, Firebase, Firestore, Supabase]]',
    '[[o:DATA/ML]]    [[d:→]] [[w:Pandas, NumPy, scikit-learn, Jupyter]]',
    '[[o:PLATFORMS]]  [[d:→]] [[w:Git, Docker, Google Cloud]]',
  ],
  experience: () => [
    '[[o:APR 2026 → NOW]]   [[w:Software Engineer — Custom Services & R&D in Agentic AI]]',
    '                 [[d:Wizy Software Labs Inc.]]',
    '[[o:JUN → SEP 2025]]   [[w:AI Research & Development Intern]]',
    '                 [[d:Wizy Software Labs Inc.]]',
    '                 [[d:•]] Flask REST API summarizing [[w:water meter readings]]',
    '                 [[d:•]] n8n AI workflow generating [[w:synthetic scanner datasets]]',
    '                 [[d:•]] Researched [[w:Gemini Nano Banana & Gemma]] for field ops',
  ],
  certs: () => [
    '[[g:✓]] [[w:Google AI]] [[d:(7 courses)]]            [[d:— Google/Coursera, Mar 2026]]',
    '[[g:✓]] [[w:Google AI Essentials]] [[d:(5 courses)]] [[d:— Google/Coursera, Apr 2026]]',
    '[[g:✓]] [[w:Google Prompting Essentials]]        [[d:— Google/Coursera, Mar 2026]]',
    '[[g:✓]] [[w:Deep Learning: Advanced AI]]         [[d:— Udemy, Jan 2026]]',
    '[[g:✓]] [[w:NLP using Deep Learning]]            [[d:— Analytics Vidhya, Oct 2025]]',
    '[[g:✓]] [[w:Google Advanced Data Analytics]]     [[d:— Google/Coursera, 2025]]',
    '[[g:✓]] [[w:Google Data Analytics]]              [[d:— Google/Coursera, 2025]]',
    "[[d:previews + verify links → CERTIFICATIONS card in]] [[c:/metrics]]",
  ],
  contact: () => [
    '[[o:EMAIL]]    [[d:→]] [[w:ranjovidad@gmail.com]]',
    '[[o:PHONE]]    [[d:→]] [[w:+63 99 3659 0285]]',
    '[[o:GITHUB]]   [[d:→]] [[w:github.com/xaris-tech]]',
    '[[o:LINKEDIN]] [[d:→]] [[w:linkedin.com/in/ranjo-vidad]]',
  ],
  uptime: () => {
    const s = Math.floor((Date.now() - START_TIME) / 1000)
    return [`[[d:session uptime:]] [[w:${Math.floor(s / 60)}m ${s % 60}s]] [[d:—]] [[o:automating since 2022]]`]
  },
}

const BOOT_LOG = [
  '[ 0.000000 ] Initializing RANJO_VIDAD Core v1.0.42-STABLE...',
  '[ 0.452184 ] Loading agentic AI engines... [ OK ]',
  '[ 0.892110 ] Mounting OCR + workflow pipelines... [ OK ]',
  '[ 1.201452 ] Establishing secure handshake... [ OK ]',
  '[ 1.688313 ] Detected venture module: XARIS... [ INCUBATING ]',
  '',
  'LOGIN SUCCESSFUL. WELCOME BACK, RANJO.',
  "type 'help' to list commands — or 'xaris' to see what's being built.",
  '',
]

const DEMO_COMMANDS = ['xaris', 'whoami', 'projects', 'skills', 'experience']

export function initTerminal() {
  const body = document.getElementById('terminal-body')!
  const output = document.getElementById('terminal-output')!
  const inputLine = document.getElementById('terminal-input-line')!
  const input = document.getElementById('terminal-input') as HTMLInputElement

  const history: string[] = []
  let historyIndex = -1
  let userHasInteracted = false
  let demoTimer: ReturnType<typeof setTimeout> | undefined
  let demoIndex = 0

  const scrollDown = () => { body.scrollTop = body.scrollHeight }

  const SEG_CLASS: Record<string, string> = {
    w: 'text-white font-medium',
    o: 'text-accent-orange',
    d: 'text-on-surface-variant/60',
    g: 'text-success font-bold',
    c: 'text-primary font-bold',
  }

  // Renders [[x:...]] color tokens as spans; ]] followed by ] stays inside the token
  const print = (text: string, cls = '') => {
    const p = document.createElement('p')
    if (cls) p.className = cls
    if (!text) {
      p.textContent = ' '
      output.appendChild(p)
      scrollDown()
      return
    }
    const re = /\[\[(\w):(.*?)\]\](?!\])/g
    let last = 0
    let m: RegExpExecArray | null
    while ((m = re.exec(text))) {
      if (m.index > last) p.append(text.slice(last, m.index))
      const span = document.createElement('span')
      span.className = SEG_CLASS[m[1]] ?? ''
      span.textContent = m[2]
      p.appendChild(span)
      last = re.lastIndex
    }
    if (last < text.length) p.append(text.slice(last))
    output.appendChild(p)
    scrollDown()
  }

  const printXaris = () => {
    const pre = document.createElement('pre')
    pre.className = 'xaris-logo xaris-burst'
    pre.textContent = XARIS_LOGO
    pre.dataset.text = XARIS_LOGO
    output.appendChild(pre)
    setTimeout(() => pre.classList.remove('xaris-burst'), 1000)
    print('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'text-accent-orange')
    print('[[o:★ XARIS]] [[d:—]] [[w:venture in incubation]]')
    print('[[o:MISSION]]  [[d:→]] [[w:agentic AI systems that automate real-world operations]]')
    print('[[o:STATUS]]   [[d:→]] [[g:INCUBATING]] [[d:// building toward founding]]')
    print('[[o:FOUNDER]]  [[d:→]] [[w:Ranjo B. Vidad]]')
    print('[[o:GITHUB]]   [[d:→]] [[w:github.com/xaris-tech]]')
    print('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'text-accent-orange')
    scrollDown()
  }

  const printPrompt = (cmd: string) => {
    const p = document.createElement('p')
    const prompt = document.createElement('span')
    prompt.className = 'text-primary-container'
    prompt.textContent = 'ranjo@core:~# '
    const c = document.createElement('span')
    c.className = 'text-white'
    c.textContent = cmd
    p.append(prompt, c)
    output.appendChild(p)
    scrollDown()
  }

  const run = (raw: string) => {
    const cmd = raw.trim().toLowerCase()
    printPrompt(raw)
    if (!cmd) return
    history.push(raw)
    historyIndex = history.length
    if (cmd === 'clear') {
      output.innerHTML = ''
      return
    }
    if (cmd === 'xaris') {
      printXaris()
      return
    }
    const fn = COMMANDS[cmd]
    if (fn) fn().forEach((line) => print(line))
    else print(`bash: ${cmd}: command not found — try 'help'`, 'text-error')
  }

  // Types a command char-by-char into the input, then runs it (idle demo mode)
  const demoRun = () => {
    if (userHasInteracted) return
    const cmd = DEMO_COMMANDS[demoIndex % DEMO_COMMANDS.length]
    demoIndex++
    let i = 0
    const typeChar = () => {
      if (userHasInteracted) { input.value = ''; return }
      input.value = cmd.slice(0, ++i)
      if (i < cmd.length) demoTimer = setTimeout(typeChar, 70)
      else {
        demoTimer = setTimeout(() => {
          if (userHasInteracted) { input.value = ''; return }
          input.value = ''
          run(cmd)
          demoTimer = setTimeout(demoRun, 6000)
        }, 500)
      }
    }
    demoTimer = setTimeout(typeChar, 300)
  }

  const stopDemo = () => {
    if (userHasInteracted) return
    userHasInteracted = true
    clearTimeout(demoTimer)
    input.value = ''
  }

  const bootThenInteractive = () => {
    let i = 0
    const next = () => {
      if (i >= BOOT_LOG.length) {
        inputLine.hidden = false
        scrollDown()
        demoTimer = setTimeout(demoRun, 4000)
        return
      }
      const line = BOOT_LOG[i++]
      if (line === 'LOGIN SUCCESSFUL. WELCOME BACK, RANJO.') print(line, 'text-white font-bold py-1')
      else print(line)
      setTimeout(next, prefersReducedMotion ? 0 : 180)
    }
    next()
  }

  // Start boot log when terminal scrolls into view
  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      observer.disconnect()
      bootThenInteractive()
    }
  }, { threshold: 0.3 })
  observer.observe(body)

  // Click anywhere in terminal focuses input
  body.addEventListener('click', () => {
    if (!inputLine.hidden) input.focus()
  })
  input.addEventListener('focus', stopDemo)

  input.addEventListener('keydown', (e) => {
    stopDemo()
    if (e.key === 'Enter') {
      run(input.value)
      input.value = ''
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (historyIndex > 0) input.value = history[--historyIndex] ?? ''
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (historyIndex < history.length - 1) input.value = history[++historyIndex] ?? ''
      else { historyIndex = history.length; input.value = '' }
    }
  })
}
