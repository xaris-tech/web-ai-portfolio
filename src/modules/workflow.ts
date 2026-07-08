import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersReducedMotion } from './motion'
import tsJson from '../assets/workflows/techscript-automation.json'
import irJson from '../assets/workflows/weekly-ir-summary.json'
import lsJson from '../assets/workflows/lead-scoring.json'

// ---------- n8n export schema (subset we render) ----------

interface N8nNode {
  name: string
  type: string
  typeVersion?: number
  position: number[] // [x, y] — JSON imports infer number[], not a tuple
}

interface N8nExport {
  name: string
  nodes: N8nNode[]
  connections: Record<string, { main?: { node: string }[][] }>
}

// ---------- Run scripts (log lines can't come from an export — no run data) ----------

interface NodeStep {
  node: string // n8n node name
  logAs: string
  ms: number
  lines: { msg: string; cls?: string }[]
  // Fires only on every 3rd run — demos real retry/backoff handling
  retry?: { errLine: string; retryLine: string; ms: number }
}

type Step =
  | { kind: 'node'; steps: NodeStep[] } // >1 = parallel branches
  | { kind: 'packets'; edges: { from: string; to: string; items?: number }[] }

interface RunConfig {
  id: string
  json: N8nExport
  startLine: (run: number) => string
  doneLine: (elapsed: string) => string
  stats: Record<string, string[]> // extra tooltip lines per node name
  steps: Step[]
}

const WORKFLOWS: RunConfig[] = [
  {
    id: 'techscript-automation',
    json: tsJson as N8nExport,
    startLine: (run) => `workflow:techscript-automation → execution #${210 + run} (trigger: PD input webhook)`,
    doneLine: (t) => `workflow:techscript-automation → completed in ${t}s · techscript ready for production director`,
    stats: {
      'Manual Test': ['alt entry: manual run for testing', 'pairs with Manual Sample Input'],
      'PD Input Webhook': ['input: VA sheet link + lyrics text', 'from: production director'],
      'Manual Sample Input': ['sample VA link + lyrics payload', 'used by manual test path'],
      'Workflow Config': ['targets: techscript tab + start row', 'defaults: row 9, columns B:D'],
      'Normalize PD Input': ['parses lyrics into ordered sections', 'INTRO / VERSE / CHORUS labels'],
      'Read VA Metadata': ['locates voice-arrangement sheet', 'lists available tabs'],
      'Pick VA Sheet': ['matches correct VA tab for song', 'fuzzy title match'],
      'Read VA Values': ['reads section → WHO assignments', 'voice parts per section'],
      'Build Techscript Rows': ['builds SEQ · PRODUCTION · WHO rows', 'one row per lyric line'],
      'Clear Techscript Rows': ['clears write area B9:D first', 'other columns preserved'],
      'Write Techscript Rows': ['writes only columns B:D', 'time/staging/lights untouched'],
      'Run Summary': ['sections · rows · unassigned count', 'returned to webhook caller'],
    },
    steps: [
      { kind: 'node', steps: [{ node: 'PD Input Webhook', logAs: 'pd-input-webhook', ms: 400, lines: [
        { msg: 'node:pd-input-webhook → VA link + 42 lyric lines received', cls: 'text-primary' },
      ] }] },
      { kind: 'packets', edges: [{ from: 'PD Input Webhook', to: 'Workflow Config', items: 1 }] },
      { kind: 'node', steps: [{ node: 'Workflow Config', logAs: 'workflow-config', ms: 300, lines: [
        { msg: 'node:workflow-config → target tab 07/05 · start row 9 · columns B:D', cls: 'text-primary' },
      ] }] },
      { kind: 'packets', edges: [{ from: 'Workflow Config', to: 'Normalize PD Input', items: 1 }] },
      { kind: 'node', steps: [{ node: 'Normalize PD Input', logAs: 'normalize-pd-input', ms: 500, lines: [
        { msg: 'node:normalize-pd-input → lyrics parsed → 9 sections (INTRO, VERSE 1, CHORUS…)', cls: 'text-primary' },
      ] }] },
      { kind: 'packets', edges: [{ from: 'Normalize PD Input', to: 'Read VA Metadata', items: 9 }] },
      { kind: 'node', steps: [{ node: 'Read VA Metadata', logAs: 'read-va-metadata', ms: 450, lines: [
        { msg: 'node:read-va-metadata → VA spreadsheet located · 3 tabs', cls: 'text-primary' },
      ] }] },
      { kind: 'packets', edges: [{ from: 'Read VA Metadata', to: 'Pick VA Sheet', items: 3 }] },
      { kind: 'node', steps: [{ node: 'Pick VA Sheet', logAs: 'pick-va-sheet', ms: 300, lines: [
        { msg: "node:pick-va-sheet → matched tab: 'Heaven & Earth (D)'", cls: 'text-primary' },
      ] }] },
      { kind: 'packets', edges: [{ from: 'Pick VA Sheet', to: 'Read VA Values', items: 1 }] },
      { kind: 'node', steps: [{ node: 'Read VA Values', logAs: 'read-va-values', ms: 450, lines: [
        { msg: 'node:read-va-values → section → WHO assignments read (9 rows)', cls: 'text-primary' },
      ] }] },
      { kind: 'packets', edges: [{ from: 'Read VA Values', to: 'Build Techscript Rows', items: 9 }] },
      { kind: 'node', steps: [{ node: 'Build Techscript Rows', logAs: 'build-techscript-rows', ms: 550, lines: [
        { msg: 'node:build-techscript-rows → 27 rows built (SEQ · PRODUCTION · WHO)', cls: 'text-primary' },
      ] }] },
      { kind: 'packets', edges: [{ from: 'Build Techscript Rows', to: 'Clear Techscript Rows', items: 27 }] },
      { kind: 'node', steps: [{ node: 'Clear Techscript Rows', logAs: 'clear-techscript-rows', ms: 350, lines: [
        { msg: 'node:clear-techscript-rows → range B9:D cleared', cls: 'text-primary' },
      ] }] },
      { kind: 'packets', edges: [{ from: 'Clear Techscript Rows', to: 'Write Techscript Rows', items: 27 }] },
      { kind: 'node', steps: [{ node: 'Write Techscript Rows', logAs: 'write-techscript-rows', ms: 550, lines: [
        { msg: 'node:write-techscript-rows → 27 rows written to B:D · time/staging/lights columns preserved', cls: 'text-primary' },
      ], retry: {
        errLine: 'node:write-techscript-rows → 429 RATE_LIMIT_EXCEEDED (sheets API)',
        retryLine: 'node:write-techscript-rows → retry 1/3 (backoff 250ms)',
        ms: 800,
      } }] },
      { kind: 'packets', edges: [{ from: 'Write Techscript Rows', to: 'Run Summary', items: 1 }] },
      { kind: 'node', steps: [{ node: 'Run Summary', logAs: 'run-summary', ms: 300, lines: [
        { msg: 'node:run-summary → 9 sections · 27 rows · 0 unassigned', cls: 'text-primary' },
      ] }] },
    ],
  },
  {
    id: 'weekly-ir-summary',
    json: irJson as N8nExport,
    startLine: () => 'workflow:weekly-ir-summary → triggered (new row on MASTERLIST)',
    doneLine: (t) => `workflow:weekly-ir-summary → completed in ${t}s · summary live for 4 locations`,
    stats: {
      'Manual Run': ['alt entry: manual run for testing', 'same chain as live trigger'],
      'Row Added Trigger': ['polls MASTERLIST for new rows', 'fires on rowAdded event'],
      'Workflow Config': ['date window + location order', '4 locations · 12 team types'],
      'Read Source Rows': ['reads MASTERLIST!A1:R', 'one item per incident row'],
      'Build Weekly Summary': ['filters window · normalizes · groups', 'sort: location → team → event'],
      'Clear Target Range': ['clears summary range first', 'service-account HTTP call'],
      'Write Summary Range': ['writes WEEKLY IR BY LOCATION tab', 'grouped summary + headers'],
    },
    steps: [
      { kind: 'node', steps: [{ node: 'Row Added Trigger', logAs: 'row-added-trigger', ms: 400, lines: [
        { msg: 'node:row-added-trigger → new incident row detected on MASTERLIST', cls: 'text-primary' },
      ] }] },
      { kind: 'packets', edges: [{ from: 'Row Added Trigger', to: 'Workflow Config', items: 1 }] },
      { kind: 'node', steps: [{ node: 'Workflow Config', logAs: 'workflow-config', ms: 300, lines: [
        { msg: 'node:workflow-config → window 06/28→07/02 · 4 locations · 12 teams', cls: 'text-primary' },
      ] }] },
      { kind: 'packets', edges: [{ from: 'Workflow Config', to: 'Read Source Rows', items: 1 }] },
      { kind: 'node', steps: [{ node: 'Read Source Rows', logAs: 'read-source-rows', ms: 550, lines: [
        { msg: 'node:read-source-rows → MASTERLIST!A1:R → 138 rows', cls: 'text-primary' },
      ] }] },
      { kind: 'packets', edges: [{ from: 'Read Source Rows', to: 'Build Weekly Summary', items: 138 }] },
      { kind: 'node', steps: [{ node: 'Build Weekly Summary', logAs: 'build-weekly-summary', ms: 650, lines: [
        { msg: 'node:build-weekly-summary → 23 incidents in window → grouped by location, sorted team → event', cls: 'text-primary' },
        { msg: 'node:build-weekly-summary → Marilag 8 · Trece 6 · Jabez 5 · Silang 4', cls: 'text-primary' },
      ] }] },
      { kind: 'packets', edges: [{ from: 'Build Weekly Summary', to: 'Clear Target Range', items: 23 }] },
      { kind: 'node', steps: [{ node: 'Clear Target Range', logAs: 'clear-target-range', ms: 350, lines: [
        { msg: 'node:clear-target-range → summary range cleared', cls: 'text-primary' },
      ] }] },
      { kind: 'packets', edges: [{ from: 'Clear Target Range', to: 'Write Summary Range', items: 23 }] },
      { kind: 'node', steps: [{ node: 'Write Summary Range', logAs: 'write-summary-range', ms: 550, lines: [
        { msg: 'node:write-summary-range → grouped summary written to WEEKLY IR BY LOCATION', cls: 'text-primary' },
      ], retry: {
        errLine: 'node:write-summary-range → 429 RATE_LIMIT_EXCEEDED (sheets API)',
        retryLine: 'node:write-summary-range → retry 1/3 (backoff 250ms)',
        ms: 800,
      } }] },
    ],
  },
  {
    id: 'lead-scoring',
    json: lsJson as N8nExport,
    startLine: () => 'workflow:lead-scoring → triggered (new lead row)',
    doneLine: (t) => `workflow:lead-scoring → completed in ${t}s · lead scored and written back`,
    stats: {
      'Manual Demo Trigger': ['alt entry: demo run', 'feeds Read Leads For Demo'],
      'Live Lead Trigger': ['polls lead-intake sheet', 'fires on new lead row'],
      'Read Leads For Demo': ['reads sample leads for demo path', 'same shape as live rows'],
      'Scoring Weights': ['budget 40/25/10 · source 25/15/10', 'interest 20/20/10 weights'],
      'Calculate Lead Score': ['0–100 score from weights', 'assigns HOT/WARM/COLD tier'],
      'Prepare Sheet Update': ['builds score/tier/scoredAt fields', 'one update per lead'],
      'Update Lead Row': ['writes score back to lead row', 'idempotent by row id'],
    },
    steps: [
      { kind: 'node', steps: [{ node: 'Live Lead Trigger', logAs: 'live-lead-trigger', ms: 400, lines: [
        { msg: 'node:live-lead-trigger → new lead row detected', cls: 'text-primary' },
      ] }] },
      { kind: 'packets', edges: [{ from: 'Live Lead Trigger', to: 'Scoring Weights', items: 1 }] },
      { kind: 'node', steps: [{ node: 'Scoring Weights', logAs: 'scoring-weights', ms: 300, lines: [
        { msg: 'node:scoring-weights → weights loaded (budget 40/25/10 · source 25/15/10 · interest 20/20/10)', cls: 'text-primary' },
      ] }] },
      { kind: 'packets', edges: [{ from: 'Scoring Weights', to: 'Calculate Lead Score', items: 1 }] },
      { kind: 'node', steps: [{ node: 'Calculate Lead Score', logAs: 'calculate-lead-score', ms: 550, lines: [
        { msg: 'node:calculate-lead-score → budget HIGH + referral + automation interest → 85/100', cls: 'text-primary' },
        { msg: 'node:calculate-lead-score → tier: HOT', cls: 'text-accent-orange' },
      ] }] },
      { kind: 'packets', edges: [{ from: 'Calculate Lead Score', to: 'Prepare Sheet Update', items: 1 }] },
      { kind: 'node', steps: [{ node: 'Prepare Sheet Update', logAs: 'prepare-sheet-update', ms: 300, lines: [
        { msg: 'node:prepare-sheet-update → score · tier · scoredAt fields staged', cls: 'text-primary' },
      ] }] },
      { kind: 'packets', edges: [{ from: 'Prepare Sheet Update', to: 'Update Lead Row', items: 1 }] },
      { kind: 'node', steps: [{ node: 'Update Lead Row', logAs: 'update-lead-row', ms: 500, lines: [
        { msg: 'node:update-lead-row → lead row updated in intake sheet', cls: 'text-primary' },
      ], retry: {
        errLine: 'node:update-lead-row → 503 SERVICE_UNAVAILABLE (sheets API)',
        retryLine: 'node:update-lead-row → retry 1/3 (backoff 250ms)',
        ms: 800,
      } }] },
    ],
  },
]

// ---------- n8n node type → material symbol icon ----------

const ICONS: [string, string][] = [
  ['scheduleTrigger', 'schedule'],
  ['webhook', 'webhook'],
  ['googleSheets', 'table_chart'],
  ['googleDrive', 'folder'],
  ['googleDocs', 'description'],
  ['langchain', 'auto_awesome'],
  ['openAi', 'auto_awesome'],
  ['httpRequest', 'http'],
  ['twilio', 'sms'],
  ['facebook', 'forum'],
  ['code', 'code'],
  ['manualTrigger', 'play_arrow'],
  ['base.set', 'tune'],
]

const iconFor = (type: string) => ICONS.find(([k]) => type.includes(k))?.[1] ?? 'settings'
const isTrigger = (type: string) => type.includes('Trigger') || type.includes('webhook')
const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-')

// ---------- Layout: n8n editor coords → viewBox ----------

const VB_W = 440
const VB_H = 300
const NODE = 52
const LABEL_H = 22
const PAD = 18

interface LaidNode {
  name: string
  type: string
  typeVersion?: number
  icon: string
  trigger: boolean
  x: number
  y: number
}

interface Graph {
  nodes: LaidNode[]
  edges: { from: string; to: string }[]
}

function parseN8n(json: N8nExport): Graph {
  const raw = json.nodes.filter((n) => !n.type.includes('stickyNote'))
  const xs = raw.map((n) => n.position[0])
  const ys = raw.map((n) => n.position[1])
  const minX = Math.min(...xs)
  const minY = Math.min(...ys)
  const spanX = Math.max(...xs) - minX
  const spanY = Math.max(...ys) - minY
  const availW = VB_W - NODE - PAD * 2
  const availH = VB_H - NODE - LABEL_H - PAD * 2

  const base = (n: N8nNode): Omit<LaidNode, 'x' | 'y'> => ({
    name: n.name,
    type: n.type,
    typeVersion: n.typeVersion,
    icon: iconFor(n.type),
    trigger: isTrigger(n.type),
  })

  let nodes: LaidNode[]
  const COLS = 4
  if (raw.length > COLS + 1) {
    // Long chain — editor positions would overlap once compressed; snake into rows,
    // preserving the editor's left-to-right (then top-to-bottom) order
    const ordered = [...raw].sort((a, b) => a.position[0] - b.position[0] || a.position[1] - b.position[1])
    const rows = Math.ceil(ordered.length / COLS)
    nodes = ordered.map((n, i) => {
      const r = Math.floor(i / COLS)
      const c = r % 2 === 0 ? i % COLS : COLS - 1 - (i % COLS)
      return {
        ...base(n),
        x: PAD + c * (availW / (COLS - 1)),
        y: rows > 1 ? PAD + r * (availH / (rows - 1)) : PAD + availH / 2,
      }
    })
  } else {
    const sx = spanX > 0 ? availW / spanX : 0
    const sy = spanY > 0 ? availH / spanY : 0
    nodes = raw.map((n) => ({
      ...base(n),
      x: spanX > 0 ? PAD + (n.position[0] - minX) * sx : (VB_W - NODE) / 2,
      y: spanY > 0 ? PAD + (n.position[1] - minY) * sy : (VB_H - NODE - LABEL_H) / 2,
    }))
  }

  const names = new Set(nodes.map((n) => n.name))
  const edges: Graph['edges'] = []
  for (const [from, outputs] of Object.entries(json.connections)) {
    if (!names.has(from)) continue
    for (const branch of outputs.main ?? []) {
      for (const target of branch) if (names.has(target.node)) edges.push({ from, to: target.node })
    }
  }
  return { nodes, edges }
}

// ---------- Rendering ----------

const COLORS = { idle: '#3c494c', running: '#f97316', success: '#4ade80', error: '#ef4444' }
const SVG_NS = 'http://www.w3.org/2000/svg'
const edgeId = (from: string, to: string) => `edge-${slug(from)}-${slug(to)}`
const sleep = (ms: number) => new Promise((r) => setTimeout(r, prefersReducedMotion ? 0 : ms))

const el = (tag: string, attrs: Record<string, string>, text?: string) => {
  const e = document.createElementNS(SVG_NS, tag)
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v)
  if (text) e.textContent = text
  return e
}

gsap.registerPlugin(ScrollTrigger)

// Trigger nodes get n8n's pill-left shape; regular nodes a rounded square
const nodeShapePath = (trigger: boolean) => {
  const r = 10
  const lr = trigger ? NODE / 2 : r
  return `M ${lr} 0 H ${NODE - r} Q ${NODE} 0 ${NODE} ${r} V ${NODE - r} Q ${NODE} ${NODE} ${NODE - r} ${NODE} H ${lr} Q 0 ${NODE} 0 ${NODE - lr} V ${lr} Q 0 0 ${lr} 0 Z`
}

export function initWorkflow() {
  const svg = document.getElementById('wf-svg') as unknown as SVGSVGElement
  const log = document.getElementById('wf-log')!
  const tooltip = document.getElementById('wf-tooltip')!
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-wf-execute]')]
  const tabs = [...document.querySelectorAll<HTMLButtonElement>('[data-wf-tab]')]

  let active = WORKFLOWS[0]
  let graph = parseN8n(active.json)
  let running = false
  let runCount = 0

  const node = (name: string) => document.getElementById(`node-${slug(name)}`)! as unknown as SVGGElement

  const setState = (name: string, state: keyof typeof COLORS) => {
    const g = node(name)
    g.classList.remove('running', 'success', 'error')
    if (state !== 'idle') g.classList.add(state)
    const badge = g.querySelector<SVGGElement>('.wf-badge')!
    badge.classList.toggle('hidden', state === 'idle')
    badge.classList.toggle('wf-badge-spin', state === 'running')
    badge.querySelector('circle')!.setAttribute('fill', state === 'idle' ? 'transparent' : COLORS[state])
    const glyph = badge.querySelector('text')!
    glyph.textContent = state === 'success' ? '✓' : state === 'error' ? '!' : ''
  }

  const logLine = (msg: string, cls = '') => {
    const time = new Date().toTimeString().slice(0, 8)
    const p = document.createElement('p')
    if (cls) p.className = cls
    p.textContent = `[${time}] ${msg}`
    log.appendChild(p)
    log.scrollTop = log.scrollHeight
  }

  const resetLog = () => {
    log.innerHTML = ''
    const p = document.createElement('p')
    p.className = 'opacity-60'
    p.textContent = `[ ${active.id} idle — press EXECUTE WORKFLOW to run ]`
    log.appendChild(p)
  }

  const buildGraph = () => {
    svg.innerHTML = ''
    svg.setAttribute('viewBox', `0 0 ${VB_W} ${VB_H}`)
    svg.setAttribute('aria-label', `${active.json.name} workflow graph`)

    const byName = new Map(graph.nodes.map((n) => [n.name, n]))

    for (const e of graph.edges) {
      const a = byName.get(e.from)!
      const b = byName.get(e.to)!
      const dx = b.x - a.x
      const dy = b.y - a.y
      // Pick anchor sides from relative direction: horizontal edges leave/enter
      // left-right; mostly-vertical edges route bottom → top
      let x1: number, y1: number, x2: number, y2: number, c1: string, c2: string, arrow: string
      if (Math.abs(dx) >= Math.abs(dy)) {
        const ltr = dx >= 0
        x1 = a.x + (ltr ? NODE : 0)
        y1 = a.y + NODE / 2
        x2 = b.x + (ltr ? 0 : NODE)
        y2 = b.y + NODE / 2
        const bend = ltr ? 36 : -36
        c1 = `${x1 + bend} ${y1}`
        c2 = `${x2 - bend} ${y2}`
        arrow = ltr
          ? `M${x2 - 7} ${y2 - 4.5} L${x2} ${y2} L${x2 - 7} ${y2 + 4.5} Z`
          : `M${x2 + 7} ${y2 - 4.5} L${x2} ${y2} L${x2 + 7} ${y2 + 4.5} Z`
      } else {
        const down = dy >= 0
        x1 = a.x + NODE / 2
        y1 = a.y + (down ? NODE : 0)
        x2 = b.x + NODE / 2
        y2 = b.y + (down ? 0 : NODE)
        const bend = down ? 30 : -30
        c1 = `${x1} ${y1 + bend}`
        c2 = `${x2} ${y2 - bend}`
        arrow = down
          ? `M${x2 - 4.5} ${y2 - 7} L${x2} ${y2} L${x2 + 4.5} ${y2 - 7} Z`
          : `M${x2 - 4.5} ${y2 + 7} L${x2} ${y2} L${x2 + 4.5} ${y2 + 7} Z`
      }
      const grp = el('g', { class: 'wf-edge', id: edgeId(e.from, e.to) })
      grp.appendChild(el('path', {
        class: 'wf-edge-path',
        d: `M${x1} ${y1} C ${c1}, ${c2}, ${x2} ${y2}`,
        fill: 'none',
        'stroke-width': '2',
      }))
      grp.appendChild(el('circle', { class: 'wf-edge-dot', cx: String(x1), cy: String(y1), r: '3' }))
      grp.appendChild(el('path', { class: 'wf-edge-arrow', d: arrow }))
      svg.appendChild(grp)
    }

    svg.appendChild(el('g', { id: 'wf-packets' }))
    svg.appendChild(el('g', { id: 'wf-pills' }))

    for (const n of graph.nodes) {
      const g = el('g', { id: `node-${slug(n.name)}`, class: 'wf-node', transform: `translate(${n.x}, ${n.y})` }) as SVGGElement
      // inner group takes the assemble scale animation; outer keeps translate for drag
      const inner = el('g', { class: 'node-inner' })
      inner.appendChild(el('path', { class: 'node-shape', d: nodeShapePath(n.trigger) }))
      inner.appendChild(el('text', {
        class: 'node-icon',
        x: String(NODE / 2),
        y: String(NODE / 2 + 8),
        'text-anchor': 'middle',
        'font-family': 'Material Symbols Outlined',
        'font-size': '22',
      }, n.icon))
      inner.appendChild(el('text', {
        class: 'node-label',
        x: String(NODE / 2),
        y: String(NODE + 14),
        'text-anchor': 'middle',
        'font-family': 'JetBrains Mono',
        'font-size': '8.5',
      }, n.name))
      if (n.trigger) {
        inner.appendChild(el('text', {
          class: 'node-bolt',
          x: '-2',
          y: String(NODE - 4),
          'font-family': 'Material Symbols Outlined',
          'font-size': '12',
        }, 'bolt'))
      }
      const badge = el('g', { class: 'wf-badge hidden' })
      badge.appendChild(el('circle', { cx: String(NODE - 4), cy: '4', r: '7', fill: 'transparent', stroke: '#0b1326', 'stroke-width': '1.5' }))
      badge.appendChild(el('text', {
        x: String(NODE - 4),
        y: '7.5',
        'text-anchor': 'middle',
        'font-size': '9',
        'font-weight': 'bold',
        fill: '#0b1326',
        'font-family': 'JetBrains Mono',
      }))
      inner.appendChild(badge)
      g.appendChild(inner)
      svg.appendChild(g)
      bindTooltip(g, n)
      bindDrag(g)
    }

    prepareAssembly()
  }

  // ---------- Scroll-triggered self-assembly ----------

  let assembleTl: gsap.core.Timeline | null = null

  const prepareAssembly = () => {
    if (prefersReducedMotion) return
    assembleTl?.kill()
    svg.querySelectorAll<SVGPathElement>('.wf-edge-path').forEach((p) => {
      const len = p.getTotalLength()
      p.style.strokeDasharray = String(len)
      p.style.strokeDashoffset = String(len)
    })
    gsap.set(svg.querySelectorAll('.node-inner'), { scale: 0, opacity: 0 })
    gsap.set(svg.querySelectorAll('.wf-edge-dot, .wf-edge-arrow'), { opacity: 0 })
  }

  const assemble = () => {
    if (prefersReducedMotion) return
    assembleTl?.kill()
    const paths = [...svg.querySelectorAll<SVGPathElement>('.wf-edge-path')]
    assembleTl = gsap.timeline()
    assembleTl
      .to(svg.querySelectorAll('.node-inner'), {
        scale: 1,
        opacity: 1,
        duration: 0.45,
        stagger: 0.1,
        ease: 'back.out(1.8)',
      })
      .to(paths, {
        strokeDashoffset: 0,
        duration: 0.5,
        stagger: 0.08,
        ease: 'power1.inOut',
        onComplete: () => paths.forEach((p) => { p.style.strokeDasharray = ''; p.style.strokeDashoffset = '' }),
      }, 0.3)
      .to(svg.querySelectorAll('.wf-edge-dot, .wf-edge-arrow'), { opacity: 1, duration: 0.3 }, '-=0.2')
  }

  const resetRunVisuals = () => {
    graph.nodes.forEach((n) => setState(n.name, 'idle'))
    svg.querySelectorAll('.wf-edge').forEach((e) => e.classList.remove('edge-done'))
    const pills = document.getElementById('wf-pills')
    if (pills) pills.innerHTML = ''
  }

  // ---------- Packet + item pill ----------

  const sendPacket = (id: string, duration = 450): Promise<void> => {
    if (prefersReducedMotion) return Promise.resolve()
    return new Promise((resolve) => {
      const grp = document.getElementById(id)!
      const path = grp.querySelector<SVGPathElement>('.wf-edge-path')!
      const packetLayer = document.getElementById('wf-packets')!
      const len = path.getTotalLength()
      const dot = el('circle', { r: '4', fill: '#22d3ee' })
      ;(dot as SVGCircleElement).style.filter = 'drop-shadow(0 0 4px #22d3ee)'
      packetLayer.appendChild(dot)
      const start = performance.now()
      const frame = (now: number) => {
        const t = Math.min((now - start) / duration, 1)
        const pt = path.getPointAtLength(t * len)
        dot.setAttribute('cx', String(pt.x))
        dot.setAttribute('cy', String(pt.y))
        if (t < 1) requestAnimationFrame(frame)
        else {
          dot.remove()
          resolve()
        }
      }
      requestAnimationFrame(frame)
    })
  }

  const markEdgeDone = (id: string, items?: number) => {
    const grp = document.getElementById(id)!
    grp.classList.add('edge-done')
    if (items === undefined) return
    const path = grp.querySelector<SVGPathElement>('.wf-edge-path')!
    const mid = path.getPointAtLength(path.getTotalLength() / 2)
    const label = `${items} item${items === 1 ? '' : 's'}`
    const w = label.length * 5 + 10
    const pill = el('g', { class: 'wf-pill' })
    pill.appendChild(el('rect', { x: String(mid.x - w / 2), y: String(mid.y - 8), width: String(w), height: '16', rx: '8' }))
    pill.appendChild(el('text', {
      x: String(mid.x),
      y: String(mid.y + 3),
      'text-anchor': 'middle',
      'font-family': 'JetBrains Mono',
      'font-size': '8',
    }, label))
    document.getElementById('wf-pills')!.appendChild(pill)
  }

  // ---------- Run engine ----------

  const runNodeStep = async (s: NodeStep, withRetry: boolean) => {
    setState(s.node, 'running')
    logLine(`node:${s.logAs} → executing...`)
    await sleep(s.ms)
    if (withRetry && s.retry) {
      setState(s.node, 'error')
      logLine(s.retry.errLine, 'text-error')
      await sleep(700)
      logLine(s.retry.retryLine, 'text-accent-orange')
      setState(s.node, 'running')
      await sleep(s.retry.ms)
    }
    setState(s.node, 'success')
    s.lines.forEach((l) => logLine(l.msg, l.cls ?? ''))
  }

  const execute = async () => {
    if (running) return
    running = true
    runCount++
    buttons.forEach((b) => { b.disabled = true; b.style.opacity = '0.5' })
    log.innerHTML = ''
    resetRunVisuals()

    // Every 3rd run: one node fails and retries — demos error handling honestly
    const failThisRun = runCount % 3 === 0
    const started = performance.now()

    logLine(active.startLine(runCount), 'text-white')
    for (const step of active.steps) {
      if (step.kind === 'node') {
        await Promise.all(step.steps.map((s) => runNodeStep(s, failThisRun)))
      } else {
        await Promise.all(step.edges.map(async (e) => {
          const id = edgeId(e.from, e.to)
          await sendPacket(id)
          markEdgeDone(id, e.items)
        }))
      }
    }
    const elapsed = ((performance.now() - started) / 1000).toFixed(2)
    logLine(active.doneLine(elapsed), 'text-white')

    running = false
    buttons.forEach((b) => { b.disabled = false; b.style.opacity = '' })
  }

  buttons.forEach((b) => b.addEventListener('click', execute))

  // ---------- Tabs ----------

  const selectWorkflow = (id: string) => {
    if (running) return
    const wf = WORKFLOWS.find((w) => w.id === id)
    if (!wf || wf === active) return
    active = wf
    graph = parseN8n(active.json)
    tabs.forEach((t) => t.classList.toggle('wf-tab-active', t.dataset.wfTab === id))
    buildGraph()
    resetLog()
    // Section already on screen (user just clicked a tab) — assemble right away
    assemble()
  }

  tabs.forEach((t) => t.addEventListener('click', () => selectWorkflow(t.dataset.wfTab!)))

  // ---------- Hover tooltips: real node type from export + curated stats ----------

  const container = svg.closest('div')!

  function bindTooltip(g: SVGGElement, n: LaidNode) {
    g.addEventListener('pointerenter', () => {
      tooltip.textContent = ''
      const lines = [`type: ${n.type}${n.typeVersion ? ` (v${n.typeVersion})` : ''}`, ...(active.stats[n.name] ?? [])]
      lines.forEach((line) => {
        const p = document.createElement('p')
        p.textContent = line
        tooltip.appendChild(p)
      })
      tooltip.classList.remove('hidden')
    })
    g.addEventListener('pointermove', (e) => {
      const rect = container.getBoundingClientRect()
      tooltip.style.left = `${e.clientX - rect.left + 12}px`
      tooltip.style.top = `${e.clientY - rect.top + 12}px`
    })
    g.addEventListener('pointerleave', () => tooltip.classList.add('hidden'))
  }

  // ---------- Drag nodes for play (edges stay put — playful, not a real editor) ----------

  let dragging: { g: SVGGElement; startX: number; startY: number; baseX: number; baseY: number } | null = null

  const parseTranslate = (g: SVGGElement) => {
    const m = /translate\(([-\d.]+),\s*([-\d.]+)\)/.exec(g.getAttribute('transform') ?? '')
    return m ? { x: Number(m[1]), y: Number(m[2]) } : { x: 0, y: 0 }
  }

  const svgPoint = (e: PointerEvent) => {
    const pt = svg.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    return pt.matrixTransform(svg.getScreenCTM()!.inverse())
  }

  function bindDrag(g: SVGGElement) {
    g.addEventListener('pointerdown', (e) => {
      const p = svgPoint(e)
      const base = parseTranslate(g)
      dragging = { g, startX: p.x, startY: p.y, baseX: base.x, baseY: base.y }
      g.setPointerCapture(e.pointerId)
    })
    g.addEventListener('pointermove', (e) => {
      if (!dragging || dragging.g !== g) return
      const p = svgPoint(e)
      g.setAttribute('transform', `translate(${dragging.baseX + p.x - dragging.startX}, ${dragging.baseY + p.y - dragging.startY})`)
    })
    g.addEventListener('pointerup', () => { dragging = null })
  }

  // ---------- Init ----------

  buildGraph()
  tabs.forEach((t) => t.classList.toggle('wf-tab-active', t.dataset.wfTab === active.id))

  if (!prefersReducedMotion) {
    ScrollTrigger.create({
      trigger: '#workflows',
      start: 'top 70%',
      onEnter: () => { prepareAssembly(); assemble() },
      onEnterBack: () => { prepareAssembly(); assemble() },
    })
  }
}
