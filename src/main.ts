import './styles/main.css'
import './modules/motion'
import { runBootSequence } from './modules/boot'
import { initNav } from './modules/nav'
import { initComms } from './modules/comms'
import { initReveals } from './modules/reveal'
import { initCounters } from './modules/counters'
import { initTypewriter, scrambleIn } from './modules/typewriter'
import { initTerminal } from './modules/terminal'
import { initWorkflow } from './modules/workflow'
import { initBackground } from './modules/background'
import { initCardTilt } from './modules/cards'
import { initMetricDrawer } from './modules/metric-drawer'
import { initBadgeSlideshow } from './modules/badge-slideshow'
import { initMascots } from './modules/mascots'

initBackground()
initNav()
initComms()

runBootSequence().then(() => {
  initReveals()
  initCounters()
  initTerminal()
  initWorkflow()
  initCardTilt()
  initMetricDrawer()
  initBadgeSlideshow()
  initMascots()
  initTypewriter()
  document.querySelectorAll<HTMLElement>('[data-scramble]').forEach((el, i) => {
    setTimeout(() => scrambleIn(el), i * 150)
  })
})
