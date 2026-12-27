import { useCallback, useEffect, useRef, useState } from 'react'

const STORAGE_KEY = 'airclair-intro-seen'
const HOLD_MS = 2100
const LEAVE_MS = 760

function shouldShowOnLoad() {
  if (typeof window === 'undefined') return false
  try {
    const params = new URLSearchParams(window.location.search)
    if (params.get('intro') === '0') return false
    if (params.get('intro') === '1') return true
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    if (window.sessionStorage.getItem(STORAGE_KEY) === '1') return false
  } catch (e) {}
  return true
}

export default function Intro() {
  const [phase, setPhase] = useState(() => (shouldShowOnLoad() ? 'playing' : 'hidden'))
  const phaseRef = useRef(phase)
  const holdTimer = useRef(0)
  const leaveTimer = useRef(0)
  phaseRef.current = phase

  const clearTimers = () => {
    window.clearTimeout(holdTimer.current)
    window.clearTimeout(leaveTimer.current)
  }

  const beginLeave = useCallback(() => {
    if (phaseRef.current !== 'playing') return
    phaseRef.current = 'leaving'
    window.clearTimeout(holdTimer.current)
    setPhase('leaving')
    document.documentElement.classList.remove('intro-running')
    try {
      window.sessionStorage.setItem(STORAGE_KEY, '1')
    } catch (e) {}
    leaveTimer.current = window.setTimeout(() => {
      phaseRef.current = 'hidden'
      setPhase('hidden')
      document.documentElement.classList.remove('intro-open')
    }, LEAVE_MS)
  }, [])

  const beginPlay = useCallback(() => {
    clearTimers()
    phaseRef.current = 'playing'
    setPhase('playing')
    document.documentElement.classList.add('intro-open')
    // Hold hero reveal animations until the curtain lifts.
    document.documentElement.classList.add('intro-running')
    try {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    } catch (e) {}
    holdTimer.current = window.setTimeout(beginLeave, HOLD_MS)
  }, [beginLeave])

  useEffect(() => {
    if (phase === 'playing') {
      document.documentElement.classList.add('intro-open')
      document.documentElement.classList.add('intro-running')
      holdTimer.current = window.setTimeout(beginLeave, HOLD_MS)
      const onKey = () => beginLeave()
      const onWheel = () => beginLeave()
      window.addEventListener('keydown', onKey)
      window.addEventListener('wheel', onWheel, { passive: true })
      return () => {
        window.clearTimeout(holdTimer.current)
        window.removeEventListener('keydown', onKey)
        window.removeEventListener('wheel', onWheel)
      }
    }
    if (phase === 'hidden') {
      document.documentElement.classList.remove('intro-open')
      document.documentElement.classList.remove('intro-running')
    }
  }, [phase, beginLeave])

  useEffect(() => {
    const onReplay = () => beginPlay()
    window.addEventListener('airclair:replay-intro', onReplay)
    return () => {
      window.removeEventListener('airclair:replay-intro', onReplay)
      clearTimers()
      window.clearTimeout(holdTimer.current)
      window.clearTimeout(leaveTimer.current)
      document.documentElement.classList.remove('intro-open', 'intro-running')
    }
  }, [beginPlay])

  if (phase === 'hidden') return null

  return (
    <div
      className={`intro${phase === 'leaving' ? ' is-leaving' : ''}`}
      aria-hidden="true"
      onPointerDown={beginLeave}
    >
      <div className="intro__aurora" aria-hidden="true"></div>
      <div className="intro__grid" aria-hidden="true"></div>

      <div className="intro__inner">
        <div className="intro__orbit" aria-hidden="true">
          <span className="intro__ring intro__ring--a"></span>
          <span className="intro__ring intro__ring--b"></span>
          <span className="intro__ring intro__ring--c"></span>
          <span className="intro__spark"></span>
        </div>

        <p className="intro__eyebrow">
          <span className="intro__eyebrow-line"></span>
          <span>L'air qui nous entoure</span>
          <span className="intro__eyebrow-line"></span>
        </p>

        <p className="intro__word" aria-label="airclair">
          {'airclair'.split('').map((letter, i) => (
            <span className="intro__letter" style={{ '--i': i }} key={i}>{letter}</span>
          ))}
        </p>

        <p className="intro__tagline">
          Comprendre l'invisible. <span className="serif italic">Protéger le vivant.</span>
        </p>
      </div>

      <div className="intro__footer">
        <span className="intro__footer-label">Une expérience Airclair</span>
        <button className="intro__skip" type="button" tabIndex={-1} onClick={beginLeave}>
          <span>Passer l'introduction</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M5 12H19M19 12L13 6M19 12L13 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      <span className="intro__progress" aria-hidden="true"></span>
    </div>
  )
}
