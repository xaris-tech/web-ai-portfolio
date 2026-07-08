import { prefersReducedMotion } from './motion'

/*
 * Pixel-art AI agent pets that roam the bottom of the viewport.
 * Original sprites, affectionately inspired by Claude Code (orange crab)
 * and Codex (teal bot). Drawn as box-shadow pixels — no image assets.
 */

type PixelMap = string[]

// legend: o=orange, O=dark orange, w=white, k=dark, t=teal, T=dark teal, .=empty
const CRAB: PixelMap = [
  '..o....o..',
  '..O....O..',
  '.oooooooo.',
  'oooooooooo',
  'ow.oooo.wo',
  'ok.oooo.ko',
  'oooooooooo',
  '.oooooooo.',
  '.O.O..O.O.',
  'O..O..O..O',
]

const BOT: PixelMap = [
  '....tt....',
  '....tt....',
  '..tttttt..',
  '.tttttttt.',
  'tt.wttw.tt',
  'tt.kttk.tt',
  '.tttttttt.',
  '..tTTTTt..',
  '..T....T..',
  '.TT....TT.',
]

const COLORS: Record<string, string> = {
  o: '#f97316',
  O: '#c2410c',
  w: '#ffffff',
  k: '#0b1326',
  t: '#22d3ee',
  T: '#0e7490',
}

const CRAB_QUIPS = [
  'vibe coding...',
  'grep-ing reality',
  '3 agents spawned',
  'clawd.exe running',
  'ship it.',
  'automating ranjo\'s chores',
  'tests pass. suspicious.',
]

const BOT_QUIPS = [
  'refactoring the universe',
  'PR #42 approved',
  'codex.exe online',
  'tokenizing thoughts...',
  'merge conflict? not today',
  'beep. optimal.',
  'reading the docs so you don\'t',
]

const PX = 3 // pixel scale

function buildSprite(map: PixelMap): HTMLDivElement {
  const w = map[0].length
  const h = map.length
  const shadows: string[] = []
  map.forEach((row, y) => {
    ;[...row].forEach((ch, x) => {
      const color = COLORS[ch]
      if (color) shadows.push(`${(x + 1) * PX}px ${(y + 1) * PX}px 0 0 ${color}`)
    })
  })
  const wrap = document.createElement('div')
  wrap.className = 'mascot'
  wrap.style.width = `${(w + 1) * PX}px`
  wrap.style.height = `${(h + 1) * PX}px`
  const px = document.createElement('div')
  px.style.cssText = `width:${PX}px;height:${PX}px;margin-left:-${PX}px;margin-top:-${PX}px;box-shadow:${shadows.join(',')}`
  wrap.appendChild(px)

  const bubble = document.createElement('div')
  bubble.className = 'mascot-bubble'
  wrap.appendChild(bubble)

  const flame = document.createElement('div')
  flame.className = 'jet-flame'
  wrap.appendChild(flame)

  const pack = document.createElement('div')
  pack.className = 'jet-pack'
  wrap.appendChild(pack)
  return wrap
}

interface Pet {
  root: HTMLDivElement
  bubble: HTMLDivElement
  flame: HTMLDivElement
  pack: HTMLDivElement
  quips: string[]
  x: number
  vx: number
  baseY: number // px above viewport bottom
  bobAmp: number
  bobSpeed: number
  phase: number
  state: 'walk' | 'pause' | 'equip' | 'liftoff' | 'fly'
  stateUntil: number
  jumpT: number // 0 = not jumping
  bubbleUntil: number
  flyY: number
  flyVx: number
  lastTrail: number
  seqStart: number
  groundX: number
}

const FLY_QUIPS = ['jetpack.mod loaded', 'gravity is a suggestion', 'brb, orbit', 'wheeee', 'deploying from above']

export function initMascots() {
  if (prefersReducedMotion) return
  if (window.innerWidth < 640) return // skip on small phones — too busy

  const makePet = (map: PixelMap, quips: string[], x: number, baseY: number, bobAmp: number): Pet => {
    const root = buildSprite(map)
    document.body.appendChild(root)
    return {
      root,
      bubble: root.querySelector('.mascot-bubble') as HTMLDivElement,
      flame: root.querySelector('.jet-flame') as HTMLDivElement,
      pack: root.querySelector('.jet-pack') as HTMLDivElement,
      quips,
      x,
      vx: 0.35 + Math.random() * 0.3,
      baseY,
      bobAmp,
      bobSpeed: 0.002 + Math.random() * 0.002,
      phase: Math.random() * 1000,
      state: 'walk',
      stateUntil: performance.now() + 3000,
      jumpT: 0,
      bubbleUntil: 0,
      flyY: 0,
      flyVx: 0,
      lastTrail: 0,
      seqStart: 0,
      groundX: 0,
    }
  }

  const crab = makePet(CRAB, CRAB_QUIPS, 80, 6, 0) // ground walker
  const bot = makePet(BOT, BOT_QUIPS, window.innerWidth * 0.6, 34, 8) // hovers above ground

  const pets = [crab, bot]

  const say = (pet: Pet, now: number, text?: string) => {
    pet.bubble.textContent = text ?? pet.quips[Math.floor(Math.random() * pet.quips.length)]
    pet.bubble.classList.add('show')
    pet.bubbleUntil = now + 2600
  }

  pets.forEach((pet) => {
    pet.root.addEventListener('click', () => {
      if (pet.state === 'fly' || pet.state === 'equip' || pet.state === 'liftoff') return
      if (pet.jumpT === 0) pet.jumpT = 0.001
      say(pet, performance.now())
    })
  })

  const spawnTrail = (pet: Pet) => {
    const dot = document.createElement('div')
    dot.className = 'jet-trail'
    const rect = pet.root.getBoundingClientRect()
    dot.style.left = `${rect.left + rect.width / 2 - (pet.flyVx > 0 ? 14 : -14)}px`
    dot.style.top = `${rect.bottom - 2}px`
    document.body.appendChild(dot)
    setTimeout(() => dot.remove(), 700)
  }

  const startFlyby = (pet: Pet, now: number) => {
    pet.state = 'equip'
    pet.seqStart = now
    pet.groundX = pet.x
    pet.flyVx = (pet.x > window.innerWidth / 2 ? -1 : 1) * (3.2 + Math.random() * 1.6)
    pet.flyY = 160 + Math.random() * Math.min(320, window.innerHeight * 0.5)
    pet.phase = Math.random() * 1000
    pet.pack.classList.add('on')
    say(pet, now, 'equipping jetpack...')
  }

  const landPet = (pet: Pet, now: number) => {
    pet.state = 'pause'
    pet.stateUntil = now + 1500
    pet.x = Math.max(8, Math.min(window.innerWidth - 60, Math.random() * window.innerWidth))
    pet.vx = (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * 0.3)
    pet.flame.classList.remove('on', 'sputter')
    pet.pack.classList.remove('on')
  }

  // random jetpack flybys
  const scheduleFlyby = () => {
    setTimeout(() => {
      const grounded = pets.filter((p) => p.state === 'walk' || p.state === 'pause')
      if (grounded.length && !document.hidden) {
        startFlyby(grounded[Math.floor(Math.random() * grounded.length)], performance.now())
      }
      scheduleFlyby()
    }, 16000 + Math.random() * 26000)
  }
  scheduleFlyby()

  let raf = 0
  const tick = (now: number) => {
    const maxX = window.innerWidth - 60

    pets.forEach((pet) => {
      // phase 1: equipping — pack pops on, pet shivers with anticipation
      if (pet.state === 'equip') {
        const t = now - pet.seqStart
        const jitter = Math.sin(now * 0.06) * 1.2
        pet.root.style.transform = `translate(${pet.groundX + jitter}px, ${-pet.baseY}px) scaleX(${pet.flyVx < 0 ? -1 : 1}) rotate(0deg)`
        if (t > 700 && !pet.flame.classList.contains('sputter')) {
          pet.flame.classList.add('sputter') // ignition attempts
        }
        if (t > 1500) {
          pet.state = 'liftoff'
          pet.seqStart = now
          pet.flame.classList.remove('sputter')
          pet.flame.classList.add('on')
          say(pet, now, FLY_QUIPS[Math.floor(Math.random() * FLY_QUIPS.length)])
        }
        return
      }

      // phase 2: liftoff — rise from ground to cruising altitude
      if (pet.state === 'liftoff') {
        const p = Math.min((now - pet.seqStart) / 1100, 1)
        const ease = p * p // accelerate upward
        const y = pet.baseY + (pet.flyY - pet.baseY) * ease
        const tilt = (pet.flyVx > 0 ? 14 : -14) * p
        pet.x = pet.groundX + pet.flyVx * 12 * ease
        pet.root.style.transform = `translate(${pet.x}px, ${-y}px) scaleX(${pet.flyVx < 0 ? -1 : 1}) rotate(${tilt}deg)`
        if (now - pet.lastTrail > 70) {
          pet.lastTrail = now
          spawnTrail(pet)
        }
        if (p >= 1) pet.state = 'fly'
        return
      }

      // jetpack flight overrides everything
      if (pet.state === 'fly') {
        pet.x += pet.flyVx
        const wobble = Math.sin(now * 0.004 + pet.phase) * 14
        const y = pet.flyY + wobble
        const tilt = pet.flyVx > 0 ? 14 : -14
        pet.root.style.transform = `translate(${pet.x}px, ${-y}px) scaleX(${pet.flyVx < 0 ? -1 : 1}) rotate(${tilt}deg)`
        pet.bubble.style.transform = `translateX(-50%) scaleX(${pet.flyVx < 0 ? -1 : 1})`
        if (now - pet.lastTrail > 50) {
          pet.lastTrail = now
          spawnTrail(pet)
        }
        if (pet.bubbleUntil && now > pet.bubbleUntil) {
          pet.bubble.classList.remove('show')
          pet.bubbleUntil = 0
        }
        if ((pet.flyVx > 0 && pet.x > window.innerWidth + 70) || (pet.flyVx < 0 && pet.x < -70)) {
          landPet(pet, now)
        }
        return
      }

      // state machine: walk ⇄ pause
      if (now > pet.stateUntil) {
        if (pet.state === 'walk') {
          pet.state = 'pause'
          pet.stateUntil = now + 1200 + Math.random() * 2600
          if (Math.random() < 0.45) say(pet, now)
        } else {
          pet.state = 'walk'
          pet.stateUntil = now + 2500 + Math.random() * 5000
          if (Math.random() < 0.3) pet.vx *= -1
        }
      }

      if (pet.state === 'walk') {
        pet.x += pet.vx
        if (pet.x < 8 || pet.x > maxX) {
          pet.vx *= -1
          pet.x = Math.max(8, Math.min(maxX, pet.x))
        }
      }

      // jump arc
      let jumpY = 0
      if (pet.jumpT > 0) {
        pet.jumpT += 0.035
        if (pet.jumpT >= 1) pet.jumpT = 0
        else jumpY = Math.sin(pet.jumpT * Math.PI) * 26
      }

      const bob = pet.bobAmp * Math.sin(now * pet.bobSpeed + pet.phase)
      const walkBounce = pet.state === 'walk' && pet.bobAmp === 0 ? Math.abs(Math.sin(now * 0.012)) * 2 : 0
      const y = pet.baseY + bob + jumpY + walkBounce

      pet.root.style.transform = `translate(${pet.x}px, ${-y}px) scaleX(${pet.vx < 0 ? -1 : 1}) rotate(0deg)`

      if (pet.bubbleUntil && now > pet.bubbleUntil) {
        pet.bubble.classList.remove('show')
        pet.bubbleUntil = 0
      }
      // un-mirror bubble text when sprite is flipped
      pet.bubble.style.transform = `translateX(-50%) scaleX(${pet.vx < 0 ? -1 : 1})`
    })

    raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf)
    else raf = requestAnimationFrame(tick)
  })

  // greet shortly after load
  setTimeout(() => say(crab, performance.now(), 'clawd.exe attached'), 3500)
  setTimeout(() => say(bot, performance.now(), 'codex.exe attached'), 5200)
}
