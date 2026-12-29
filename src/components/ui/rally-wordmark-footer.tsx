'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { t, type Locale } from '../../i18n/utils'

export interface RallyFooterLink {
  label: string
  href: string
  external?: boolean
}

export interface RallyFooterColumn {
  heading: string
  links: RallyFooterLink[]
}

export interface RallyWordmarkFooterProps {
  locale: Locale
  /** Monoline wordmark rendered across the bottom half of the footer. Default `'hello'` */
  word?: string
  /** Colour of the interactive ball. Default `'#ff4d4f'` */
  ballColor?: string
  /** Primary contact email address. */
  email: string
  /** Name displayed in the colophon copyright line. */
  name: string
  /** Short location line shown next to contact details. */
  location?: string
  /** Short availability status text next to the HTTP badge. */
  statusText?: string
  /** Navigation columns displayed above the wordmark. */
  columns: RallyFooterColumn[]
  /** Small technical colophon note on the bottom left. */
  colophon?: string
  /** Optional class name for the inner layout. */
  className?: string
}

type LetterDef = {
  id: string
  char: string
  cx: number
  x0: number
  x1: number
  hitY: number
  baseY: number
  paths: string[]
}

// Geometric single-stroke monoline "hello" inside a 886 x 250 viewBox (left 56, right 830).
const HELLO_LETTERS: LetterDef[] = [
  {
    id: 'h',
    char: 'h',
    cx: 142,
    x0: 48,
    x1: 236,
    hitY: 102,
    baseY: 222,
    paths: ['M 56 38 L 56 222', 'M 56 154 C 56 104, 224 100, 224 156 L 224 222'],
  },
  {
    id: 'e',
    char: 'e',
    cx: 374,
    x0: 278,
    x1: 470,
    hitY: 100,
    baseY: 224,
    paths: [
      'M 288 162 L 460 162 C 460 116, 426 98, 375 98 C 320 98, 286 128, 286 164 C 286 204, 322 226, 378 226 C 414 226, 440 212, 456 194',
    ],
  },
  {
    id: 'l1',
    char: 'l',
    cx: 526,
    x0: 500,
    x1: 552,
    hitY: 38,
    baseY: 222,
    paths: ['M 526 38 L 526 222'],
  },
  {
    id: 'l2',
    char: 'l',
    cx: 592,
    x0: 566,
    x1: 618,
    hitY: 38,
    baseY: 222,
    paths: ['M 592 38 L 592 222'],
  },
  {
    id: 'o',
    char: 'o',
    cx: 744,
    x0: 652,
    x1: 836,
    hitY: 99,
    baseY: 226,
    paths: ['M 744 99 A 82 63.5 0 1 0 744 226 A 82 63.5 0 1 0 744 99 Z'],
  },
]

const OLA_LETTERS: LetterDef[] = [
  {
    id: 'o',
    char: 'o',
    cx: 190,
    x0: 92,
    x1: 288,
    hitY: 102,
    baseY: 224,
    paths: ['M 190 98 C 250 98 282 122 282 162 C 282 202 250 226 190 226 C 130 226 98 202 98 162 C 98 122 130 98 190 98 Z'],
  },
  {
    id: 'l',
    char: 'l',
    cx: 442,
    x0: 348,
    x1: 536,
    hitY: 38,
    baseY: 222,
    paths: ['M 388 38 L 388 180 C 388 210 404 224 434 224 L 502 224'],
  },
  {
    id: 'a',
    char: 'á',
    cx: 694,
    x0: 588,
    x1: 800,
    hitY: 98,
    baseY: 226,
    paths: [
      'M 780 220 L 780 158 C 780 116 748 98 696 98 C 648 98 618 116 604 138',
      'M 780 162 C 780 202 748 226 696 226 C 642 226 608 204 608 162 C 608 120 642 98 696 98',
      'M 674 74 L 714 34',
    ],
  },
]

const VB_W = 886
const VB_H = 250
const STORAGE_KEY = 'obede-rally-best'
const BALL_DIAMETER_DESKTOP = 42
const BALL_DIAMETER_MOBILE = 30
const GRAVITY = 1380 // px/s^2
const AIR_DAMP = 0.996

type LetterSpring = {
  y: number
  vy: number
  tilt: number
  vtilt: number
  glow: number
}

type Ripple = {
  id: number
  x: number
  y: number
}

const makeSprings = (count: number): LetterSpring[] =>
  Array.from({ length: count }, () => ({ y: 0, vy: 0, tilt: 0, vtilt: 0, glow: 0 }))

function getSafeLetters(word: string): LetterDef[] {
  const clean = word.trim().toLowerCase()
  if (clean === 'olá') return OLA_LETTERS
  if (!clean || clean === 'hello') return HELLO_LETTERS
  return HELLO_LETTERS
}

export function RallyWordmarkFooter({
  locale,
  word = 'hello',
  ballColor = '#ff4d4f',
  email,
  name,
  location = 'Angola',
  statusText = 'available for product & API engineering',
  columns,
  colophon = 'Built with Astro, React, GSAP, Lenis & Rough.js',
  className = '',
}: RallyWordmarkFooterProps) {
  const letters = getSafeLetters(word)
  const displayWord = word.trim() || 'hello'

  const arenaRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const ballBtnRef = useRef<HTMLButtonElement>(null)
  const letterGroupRefs = useRef<(SVGGElement | null)[]>([])
  const letterStrokeRefs = useRef<(SVGGElement | null)[]>([])

  const [score, setScore] = useState(0)
  const [best, setBest] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [copied, setCopied] = useState(false)
  const [reduced, setReduced] = useState(false)
  const [noteEmail, setNoteEmail] = useState('')
  const [noteSent, setNoteSent] = useState(false)
  const [ripples, setRipples] = useState<Ripple[]>([])

  const physicsRef = useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    scaleX: 1,
    scaleY: 1,
    ballSize: BALL_DIAMETER_DESKTOP,
    active: false,
    initialized: false,
    scoredThisDrop: false,
    score: 0,
    best: 0,
    rippleSeq: 0,
    lastHitLetter: -1,
    hitCooldown: 0,
    springs: makeSprings(letters.length),
  })

  const rafRef = useRef<number | null>(null)
  const lastTimeRef = useRef<number>(0)
  const visibleRef = useRef<boolean>(false)
  const autoBounceTimerRef = useRef<number | null>(null)
  const scheduleAutoBounceRef = useRef<(() => void) | null>(null)

  // Read saved best score and reduced-motion preference on client
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      const parsed = raw ? Number.parseInt(raw, 10) : 0
      if (Number.isFinite(parsed) && parsed > 0) {
        setBest(parsed)
        physicsRef.current.best = parsed
      }
    } catch {
      // ignore storage errors
    }

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  // Helper: map arena pixel coordinates to resting position above the "e"/"o"
  const getRestingCoords = useCallback(() => {
    const arena = arenaRef.current
    const svg = svgRef.current
    if (!arena || !svg) return null
    const aRect = arena.getBoundingClientRect()
    const sRect = svg.getBoundingClientRect()
    if (aRect.width < 10 || sRect.width < 10) return null

    const ballSize = aRect.width < 560 ? BALL_DIAMETER_MOBILE : BALL_DIAMETER_DESKTOP
    const scaleX = sRect.width / VB_W
    const scaleY = sRect.height / VB_H
    const offsetX = sRect.left - aRect.left
    const offsetY = sRect.top - aRect.top

    // Rest neatly above the "o" loop
    const target = letters[letters.length - 1]
    const rx = offsetX + target.cx * scaleX
    const ry = offsetY + target.hitY * scaleY - ballSize / 2 - 4

    return { rx, ry, ballSize, aRect, sRect, scaleX, scaleY, offsetX, offsetY }
  }, [letters])

  const paintScene = useCallback(() => {
    const p = physicsRef.current
    const ball = ballBtnRef.current
    if (ball) {
      ball.style.width = `${p.ballSize}px`
      ball.style.height = `${p.ballSize}px`
      ball.style.transform = `translate3d(${p.x - p.ballSize / 2}px, ${p.y - p.ballSize / 2}px, 0) scale(${p.scaleX}, ${p.scaleY})`
    }
    letters.forEach((_, idx) => {
      const sp = p.springs[idx]
      const g = letterGroupRefs.current[idx]
      const st = letterStrokeRefs.current[idx]
      if (g) {
        g.style.transform =
          Math.abs(sp.y) > 0.05 || Math.abs(sp.tilt) > 0.01
            ? `translate3d(0, ${sp.y.toFixed(2)}px, 0) skewX(${sp.tilt.toFixed(2)}deg)`
            : ''
      }
      if (st) {
        if (sp.glow > 0.02) {
          st.style.stroke = sp.glow > 0.45 ? '#c7c5ff' : '#d8d6ff'
          st.style.filter = `drop-shadow(0 0 ${(sp.glow * 14).toFixed(1)}px rgba(139, 134, 255, ${(sp.glow * 0.65).toFixed(2)}))`
        } else {
          st.style.stroke = ''
          st.style.filter = ''
        }
      }
    })
  }, [letters])

  const placeBallAtRest = useCallback(() => {
    const m = getRestingCoords()
    if (!m) return
    const p = physicsRef.current
    p.ballSize = m.ballSize
    p.x = m.rx
    p.y = m.ry
    p.vx = 0
    p.vy = 0
    p.scaleX = 1
    p.scaleY = 1
    p.initialized = true
    paintScene()
  }, [getRestingCoords, paintScene])

  const addRipple = useCallback((x: number, y: number) => {
    const id = ++physicsRef.current.rippleSeq
    setRipples((prev) => [...prev.slice(-3), { id, x, y }])
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id))
    }, 560)
  }, [])

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [])

  const stepPhysics = useCallback(
    (now: number) => {
      if (!visibleRef.current || document.hidden) {
        rafRef.current = null
        return
      }
      const m = getRestingCoords()
      if (!m) {
        rafRef.current = null
        return
      }

      const rawDt = (now - lastTimeRef.current) / 1000
      lastTimeRef.current = now
      const dt = Math.min(Math.max(rawDt, 0.001), 0.032)

      const p = physicsRef.current
      const r = p.ballSize / 2
      const { aRect, scaleX, scaleY, offsetX, offsetY } = m
      p.ballSize = m.ballSize

      if (p.hitCooldown > 0) p.hitCooldown -= dt

      // Integrate ball motion
      if (p.active) {
        p.vy += GRAVITY * dt
        p.vx *= Math.pow(AIR_DAMP, dt * 60)
        p.x += p.vx * dt
        p.y += p.vy * dt

        // Recover squash & stretch smoothly
        p.scaleX += (1 - p.scaleX) * Math.min(1, dt * 16)
        p.scaleY += (1 - p.scaleY) * Math.min(1, dt * 16)

        // Side walls
        if (p.x < r + 6) {
          p.x = r + 6
          p.vx = Math.abs(p.vx) * 0.86
          p.scaleX = 0.82
          p.scaleY = 1.18
        } else if (p.x > aRect.width - r - 6) {
          p.x = aRect.width - r - 6
          p.vx = -Math.abs(p.vx) * 0.86
          p.scaleX = 0.82
          p.scaleY = 1.18
        }

        // Ceiling bounce (gentle so ball always stays visible inside arena)
        if (p.y < r + 4) {
          p.y = r + 4
          p.vy = Math.abs(p.vy) * 0.65
        }

        // Check collision against each monoline letter's top edge
        let hitIdx = -1
        let surfaceY = aRect.height - r - 6
        if (p.vy > 0) {
          for (let i = 0; i < letters.length; i++) {
            const L = letters[i]
            const lx0 = offsetX + L.x0 * scaleX
            const lx1 = offsetX + L.x1 * scaleX
            if (p.x >= lx0 - r * 0.35 && p.x <= lx1 + r * 0.35) {
              const springOffset = p.springs[i].y * scaleY
              const topY = offsetY + L.hitY * scaleY + springOffset - r
              if (p.y >= topY && p.y - p.vy * dt <= topY + 28) {
                hitIdx = i
                surfaceY = topY
                break
              }
            }
          }
        }

        if (hitIdx >= 0) {
          const L = letters[hitIdx]
          const impact = Math.abs(p.vy)
          p.y = surfaceY

          // Keep a lively gentle rebound off letters
          if (impact > 180) {
            p.vy = -Math.max(280, Math.min(impact * 0.72, 680))
            // Nudge horizontally slightly toward the center when near the edges
            const centerBias = (aRect.width * 0.5 - p.x) * 0.24
            const lateralFromLetter = ((p.x - (offsetX + L.cx * scaleX)) / Math.max(12, (L.x1 - L.x0) * scaleX)) * 180
            p.vx += lateralFromLetter + centerBias * 0.2
            p.vx = Math.max(-440, Math.min(440, p.vx))

            // Squash on bounce
            p.scaleX = 1.24
            p.scaleY = 0.78

            // Flex the struck letter downward on a damped spring
            const sp = p.springs[hitIdx]
            sp.vy += Math.min(impact * 0.85, 560)
            sp.vtilt += (p.vx * 0.08 + (hitIdx % 2 === 0 ? -1 : 1) * 18)
            sp.glow = 1

            addRipple(p.x, surfaceY + r)

            if (p.hitCooldown <= 0) {
              p.hitCooldown = 0.14
              p.lastHitLetter = hitIdx
              p.score += 1
              setScore(p.score)
              if (p.score > p.best) {
                p.best = p.score
                setBest(p.score)
                try {
                  window.localStorage.setItem(STORAGE_KEY, String(p.best))
                } catch {
                  // ignore storage errors
                }
              }
            }
          } else {
            // Settle smoothly on top of the letter
            p.vy = 0
            p.vx *= 0.88
            if (Math.abs(p.vx) < 12) {
              p.vx = 0
              p.active = false
              p.scoredThisDrop = false
              setPlaying(false)
            }
          }
        } else {
          // Floor catch between letters resets the rally run cleanly while keeping Best
          const floorY = aRect.height - r - 6
          if (p.y >= floorY) {
            p.y = floorY
            const impact = Math.abs(p.vy)
            if (impact > 180) {
              p.vy = -impact * 0.45
              p.vx *= 0.78
              p.scaleX = 1.18
              p.scaleY = 0.84
              if (p.score > 0 && !p.scoredThisDrop) {
                p.scoredThisDrop = true
                p.score = 0
                setScore(0)
              }
            } else {
              p.vy = 0
              p.vx *= 0.86
              if (Math.abs(p.vx) < 10) {
                p.vx = 0
                p.active = false
                setPlaying(false)
              }
            }
          }
        }
      }

      // Integrate letter springs even after the ball slows down
      let anySpringMoving = false
      const stiffness = 210
      const damping = 13.5
      for (let i = 0; i < p.springs.length; i++) {
        const sp = p.springs[i]
        const ay = -stiffness * sp.y - damping * sp.vy
        sp.vy += ay * dt
        sp.y += sp.vy * dt

        const at = -180 * sp.tilt - 14 * sp.vtilt
        sp.vtilt += at * dt
        sp.tilt += sp.vtilt * dt

        sp.glow = Math.max(0, sp.glow - dt * 1.9)

        if (Math.abs(sp.y) > 0.08 || Math.abs(sp.vy) > 0.6 || Math.abs(sp.tilt) > 0.02 || sp.glow > 0.02) {
          anySpringMoving = true
        } else {
          sp.y = 0
          sp.vy = 0
          sp.tilt = 0
          sp.vtilt = 0
          sp.glow = 0
        }
      }

      paintScene()

      if (p.active || anySpringMoving) {
        rafRef.current = requestAnimationFrame(stepPhysics)
      } else {
        rafRef.current = null
        scheduleAutoBounceRef.current?.()
      }
    },
    [addRipple, getRestingCoords, letters, paintScene],
  )

  const ensureLoop = useCallback(() => {
    if (reduced || !visibleRef.current || rafRef.current !== null) return
    lastTimeRef.current = performance.now()
    rafRef.current = requestAnimationFrame(stepPhysics)
  }, [reduced, stepPhysics])

  const kickBall = useCallback(() => {
    const p = physicsRef.current
    if (!p.initialized) placeBallAtRest()

    if (reduced) {
      // Static accessible feedback under reduced motion: still increments score on intentional tap
      p.score += 1
      setScore(p.score)
      if (p.score > p.best) {
        p.best = p.score
        setBest(p.score)
        try {
          window.localStorage.setItem(STORAGE_KEY, String(p.best))
        } catch {
          // ignore
        }
      }
      return
    }

    const m = getRestingCoords()
    const width = m?.aRect.width || 900
    // Kick upward and arc toward the other half of the wordmark
    const towardCenter = p.x > width * 0.5 ? -1 : 1
    const jitter = (Math.random() - 0.5) * 140
    p.vx = towardCenter * (150 + Math.random() * 140) + jitter
    p.vy = -(560 + Math.random() * 140)
    p.scaleX = 0.8
    p.scaleY = 1.24
    p.scoredThisDrop = false
    p.active = true
    setPlaying(true)
    ensureLoop()
  }, [ensureLoop, getRestingCoords, placeBallAtRest, reduced])

  const scheduleAutoBounce = useCallback(() => {
    if (reduced || !visibleRef.current || document.hidden || physicsRef.current.active) return
    if (autoBounceTimerRef.current !== null) window.clearTimeout(autoBounceTimerRef.current)
    autoBounceTimerRef.current = window.setTimeout(() => {
      autoBounceTimerRef.current = null
      if (!visibleRef.current || document.hidden || physicsRef.current.active) return

      const p = physicsRef.current
      const m = getRestingCoords()
      if (!m) return
      if (!p.initialized) placeBallAtRest()

      const width = m.aRect.width
      const towardCenter = p.x > width * 0.5 ? -1 : 1
      p.vx = towardCenter * 180
      p.vy = -620
      p.scaleX = 0.8
      p.scaleY = 1.24
      p.scoredThisDrop = false
      p.active = true
      setPlaying(true)
      ensureLoop()
    }, 900)
  }, [ensureLoop, getRestingCoords, placeBallAtRest, reduced])

  scheduleAutoBounceRef.current = scheduleAutoBounce

  // Observe visibility and tab focus + handle resize cleanly
  useEffect(() => {
    const arena = arenaRef.current
    if (!arena) return

    placeBallAtRest()

    const io = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting
        if (entry.isIntersecting) {
          if (!physicsRef.current.initialized) placeBallAtRest()
          if (physicsRef.current.active) ensureLoop()
          else scheduleAutoBounceRef.current?.()
        } else {
          stopLoop()
          if (autoBounceTimerRef.current !== null) {
            window.clearTimeout(autoBounceTimerRef.current)
            autoBounceTimerRef.current = null
          }
        }
      },
      { threshold: 0.05 },
    )
    io.observe(arena)

    const ro = new ResizeObserver(() => {
      if (!physicsRef.current.active) {
        placeBallAtRest()
      }
    })
    ro.observe(arena)

    const onVisibility = () => {
      if (document.hidden) {
        stopLoop()
      } else if (visibleRef.current && physicsRef.current.active) {
        ensureLoop()
      } else if (!document.hidden && visibleRef.current) {
        scheduleAutoBounceRef.current?.()
      }
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      io.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      stopLoop()
      if (autoBounceTimerRef.current !== null) window.clearTimeout(autoBounceTimerRef.current)
    }
  }, [ensureLoop, placeBallAtRest, stopLoop])

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(email)
    } catch {
      // clipboard API unavailable
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }, [email])

  const handleScrollTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  }, [reduced])

  const handleNoteSubmit = useCallback(
    (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault()
      const sender = noteEmail.trim()
      if (!sender) return
      const subject = encodeURIComponent('Project inquiry from portfolio')
      const body = encodeURIComponent(`Hi ${name},\n\nMy email is ${sender}. I would like to talk about a project.\n`)
      window.location.href = `mailto:${email}?subject=${subject}&body=${body}`
      setNoteSent(true)
      window.setTimeout(() => setNoteSent(false), 4000)
    },
    [email, name, noteEmail],
  )

  return (
    <div className={`rwf ${className}`}>
      <style>{RALLY_CSS}</style>

      {/* Top editorial section */}
      <div className="shell rwf__top">
        <div className="rwf__topbar">
          <div className="rwf__badge">
            <span className="rwf__method">POST /contact</span>
            <span className="rwf__status">{statusText}</span>
          </div>

          <div className="rwf__topbar-right">
            <div className="rwf__scoreboard" aria-live="polite" aria-label={`${t(locale, 'Rally score')} ${score}, ${t(locale, 'best')} ${best}`}>
              <span>
                <em className="rwf__stat-label">{t(locale, 'SCORE')}</em>
                <strong className="rwf__stat-val">{String(score).padStart(2, '0')}</strong>
              </span>
              <span className="rwf__stat-sep" aria-hidden="true">/</span>
              <span>
                <em className="rwf__stat-label">{t(locale, 'BEST')}</em>
                <strong className="rwf__stat-val">{String(best).padStart(2, '0')}</strong>
              </span>
            </div>

            <button type="button" className="rwf__top-btn" onClick={handleScrollTop} aria-label={t(locale, 'Scroll back to top')}>
              <span>{t(locale, 'TOP')}</span>
              <span className="rwf__top-icon" aria-hidden="true">↑</span>
            </button>
          </div>
        </div>

        <div className="rwf__grid">
          <div className="rwf__contact">
            <p className="rwf__kicker">{t(locale, 'Have a system or product to sketch out?')}</p>
            <form className="rwf__form" onSubmit={handleNoteSubmit}>
              <label htmlFor="rwf-email" className="sr-only">
                {t(locale, 'Your email address')}
              </label>
              <input
                id="rwf-email"
                type="email"
                required
                placeholder={t(locale, 'your@email.com')}
                value={noteEmail}
                onChange={(e) => setNoteEmail(e.target.value)}
                className="rwf__input"
              />
              <button type="submit" className="rwf__submit">
                {t(locale, noteSent ? 'Opening mail' : 'Say hi')}
                <span aria-hidden="true">→</span>
              </button>
            </form>
            <p className="rwf__form-note">
              {t(locale, 'Opens your mail app addressed to')} <a href={`mailto:${email}`} className="rwf__inline-link">{email}</a>. {t(locale, 'No spam or mailing list.')}
            </p>

            <div className="rwf__meta-row">
              <button type="button" className="rwf__copy-btn" onClick={handleCopyEmail}>
                <span>{copied ? '200 COPIED!' : email}</span>
              </button>
              <span className="rwf__loc">{location} · WAT</span>
            </div>
          </div>

          <nav className="rwf__cols" aria-label={t(locale, 'Footer navigation')}>
            {columns.map((col) => (
              <div key={col.heading} className="rwf__col">
                <h2 className="rwf__col-title">{t(locale, col.heading)}</h2>
                <ul className="rwf__list">
                  {col.links.map((link) => (
                    <li key={link.label + link.href}>
                      <a
                        href={link.href}
                        target={link.external ? '_blank' : undefined}
                        rel={link.external ? 'noreferrer noopener' : undefined}
                        className="rwf__link"
                      >
                        {t(locale, link.label)}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
      </div>

      {/* Bottom interactive giant monoline wordmark + ball arena */}
      <div ref={arenaRef} className="rwf__arena" data-rally-arena>
        <div className="rwf__hint" aria-hidden="true">
          <span className="rwf__hint-dot" style={{ background: ballColor }} />
          <span>{t(locale, reduced ? 'reduced motion active' : playing ? 'keep it bouncing' : 'tap the ball to rally')}</span>
        </div>

        {/* Impact ripples */}
        {ripples.map((r) => (
          <span
            key={r.id}
            className="rwf__ripple"
            style={{ left: r.x, top: r.y, borderColor: ballColor }}
            aria-hidden="true"
          />
        ))}

        {/* Interactive red ball */}
        <button
          ref={ballBtnRef}
          type="button"
          className="rwf__ball"
          onClick={kickBall}
          aria-label={`${t(locale, 'Bounce the ball off the hello wordmark. Current score')} ${score}, ${t(locale, 'best')} ${best}.`}
          style={{
            background: `radial-gradient(circle at 32% 28%, #ff8787 0%, ${ballColor} 46%, #c92a2a 100%)`,
          }}
        >
          <span className="rwf__ball-shine" aria-hidden="true" />
        </button>

        {/* Monoline SVG wordmark */}
        <div className="rwf__word-wrap">
          <svg
            ref={svgRef}
            className="rwf__word"
            viewBox={`0 0 ${VB_W} ${VB_H}`}
            fill="none"
            role="img"
            aria-label={displayWord}
            preserveAspectRatio="xMidYMax meet"
          >
            <g className="rwf__baseline">
              <line x1="20" y1="228" x2={VB_W - 20} y2="228" />
            </g>
            {letters.map((L, idx) => (
              <g
                key={L.id}
                ref={(el) => {
                  letterGroupRefs.current[idx] = el
                }}
                className="rwf__letter"
                style={{ transformOrigin: `${L.cx}px ${L.baseY}px` }}
              >
                <g
                  ref={(el) => {
                    letterStrokeRefs.current[idx] = el
                  }}
                  className="rwf__stroke"
                >
                  {L.paths.map((d, pIdx) => (
                    <path key={pIdx} d={d} />
                  ))}
                </g>
              </g>
            ))}
          </svg>
        </div>
      </div>

      {/* Bottom colophon */}
      <div className="shell rwf__colophon">
        <span>{colophon}</span>
        <span>&copy; 2026 {name}</span>
      </div>
    </div>
  )
}

const RALLY_CSS = `
.rwf {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 100svh;
  padding-top: clamp(3rem, 2.2rem + 3vw, 4.75rem);
  padding-bottom: clamp(4.25rem, 3.6rem + 1.5vw, 5.25rem);
  color: var(--c-dark-fg, #f4f4f8);
  overflow-x: clip;
}

.rwf__top {
  display: flex;
  flex-direction: column;
  gap: clamp(2.25rem, 1.8rem + 2vw, 3.75rem);
}

.rwf__topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid var(--c-dark-line, #2d2d3a);
}

.rwf__badge {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.rwf__method {
  display: inline-flex;
  align-items: center;
  padding: 0.3em 0.65em;
  border-radius: 6px;
  border: 1px solid rgba(169, 166, 255, 0.45);
  background: rgba(91, 86, 214, 0.24);
  color: #e2e0ff;
  font-family: var(--f-mono);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.04em;
}

.rwf__status {
  font-family: var(--f-mono);
  font-size: 0.75rem;
  color: var(--c-dark-muted, #b0b0c2);
}

.rwf__topbar-right {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  flex-wrap: wrap;
}

.rwf__scoreboard {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  min-height: 44px;
  padding: 0 0.85rem;
  border-radius: 6px;
  border: 1px solid var(--c-dark-line, #2d2d3a);
  background: rgba(27, 27, 34, 0.8);
  font-family: var(--f-mono);
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
}

.rwf__scoreboard > span {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}

.rwf__stat-label {
  font-style: normal;
  color: var(--c-dark-muted, #b0b0c2);
  font-size: 0.68rem;
  letter-spacing: 0.08em;
}

.rwf__stat-val {
  color: #f4f4f8;
  font-weight: 600;
}

.rwf__stat-sep {
  color: #5b5b70;
}

.rwf__top-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  min-height: 44px;
  padding: 0.35rem 0.45rem 0.35rem 0.9rem;
  border-radius: 6px;
  border: 1px solid var(--c-dark-line, #2d2d3a);
  background: var(--c-dark-surface, #1b1b22);
  color: var(--c-dark-fg, #f4f4f8);
  font-family: var(--f-mono);
  font-size: 0.75rem;
  transition: border-color 0.22s ease;
}

.rwf__top-icon {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 4px;
  background: var(--c-accent, #5b56d6);
  color: #ffffff;
  font-weight: 600;
  transition: translate 0.22s cubic-bezier(0.16, 1, 0.3, 1);
}

@media (hover: hover) {
  .rwf__top-btn:hover {
    border-color: #a9a6ff;
  }
  .rwf__top-btn:hover .rwf__top-icon {
    translate: 0 -2px;
  }
}

.rwf__grid {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1.35fr);
  gap: clamp(2rem, 1.5rem + 3vw, 4.5rem);
  align-items: start;
}

.rwf__contact {
  display: flex;
  flex-direction: column;
  gap: 0.95rem;
  min-width: 0;
}

.rwf__kicker {
  font-family: var(--f-sketch);
  font-size: clamp(1.2rem, 1rem + 0.6vw, 1.55rem);
  color: #d6d4ff;
  line-height: 1.2;
}

.rwf__form {
  display: flex;
  align-items: stretch;
  gap: 0.5rem;
  max-width: 440px;
}

.rwf__input {
  flex: 1 1 auto;
  min-width: 0;
  min-height: 46px;
  padding: 0 0.9rem;
  border-radius: 6px;
  border: 1px solid #3f3f52;
  background: rgba(27, 27, 34, 0.9);
  color: #f4f4f8;
  font-family: var(--f-mono);
  font-size: 0.85rem;
  transition: border-color 0.2s ease, background 0.2s ease;
}

.rwf__input::placeholder {
  color: #9e9eb4;
}

.rwf__input:focus {
  outline: none;
  border-color: #a9a6ff;
  background: #1f1f29;
}

.rwf__submit {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  flex: 0 0 auto;
  min-height: 46px;
  padding: 0 1.1rem;
  border-radius: 6px;
  background: var(--c-accent, #5b56d6);
  color: #ffffff;
  font-size: 0.875rem;
  font-weight: 500;
  white-space: nowrap;
  transition: background 0.2s ease, transform 0.2s ease;
}

@media (hover: hover) {
  .rwf__submit:hover {
    background: var(--c-accent-hover, #4a45c2);
  }
}

.rwf__form-note {
  font-size: 0.8125rem;
  color: var(--c-dark-muted, #b0b0c2);
  max-width: 44ch;
}

.rwf__inline-link {
  display: inline-flex;
  min-height: 24px;
  align-items: center;
  color: #d6d4ff;
  border-bottom: 1px solid rgba(214, 212, 255, 0.45);
}

.rwf__meta-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.85rem;
  margin-top: 0.25rem;
}

.rwf__copy-btn {
  display: inline-flex;
  align-items: center;
  min-height: 36px;
  padding: 0 0.75rem;
  border-radius: 6px;
  border: 1px solid var(--c-dark-line, #2d2d3a);
  background: rgba(255, 255, 255, 0.03);
  color: #f4f4f8;
  font-family: var(--f-mono);
  font-size: 0.75rem;
  transition: border-color 0.2s ease, background 0.2s ease;
}

@media (hover: hover) {
  .rwf__copy-btn:hover {
    border-color: #a9a6ff;
    background: rgba(91, 86, 214, 0.14);
  }
}

.rwf__loc {
  font-family: var(--f-mono);
  font-size: 0.75rem;
  color: var(--c-dark-muted, #b0b0c2);
}

.rwf__cols {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(1.25rem, 1rem + 1.2vw, 2.5rem);
  min-width: 0;
}

.rwf__col {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  min-width: 0;
}

.rwf__col-title {
  font-family: var(--f-mono);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--c-dark-muted, #b0b0c2);
}

.rwf__list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.rwf__link {
  display: inline-flex;
  align-items: center;
  min-height: 28px;
  font-size: 0.92rem;
  color: #f4f4f8;
  border-bottom: 1px solid transparent;
  transition: color 0.2s ease, border-color 0.2s ease;
}

@media (hover: hover) {
  .rwf__link:hover {
    color: #c7c5ff;
    border-color: #c7c5ff;
  }
}

/* Interactive rally arena */
.rwf__arena {
  position: relative;
  width: 100%;
  max-width: var(--max-w, 1480px);
  margin-inline: auto;
  padding-inline: var(--gutter, 1.5rem);
  height: clamp(230px, 38svh, 400px);
  margin-top: clamp(1.25rem, 2vw, 2.25rem);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  overflow: visible;
  user-select: none;
}

.rwf__hint {
  position: absolute;
  top: 0.25rem;
  left: var(--gutter, 1.5rem);
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-family: var(--f-mono);
  font-size: 0.72rem;
  letter-spacing: 0.04em;
  color: var(--c-dark-muted, #b0b0c2);
  pointer-events: none;
}

.rwf__hint-dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
}

.rwf__word-wrap {
  width: 100%;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  pointer-events: none;
}

.rwf__word {
  width: 100%;
  height: auto;
  max-height: clamp(150px, 28svh, 300px);
  overflow: visible;
}

.rwf__baseline line {
  stroke: rgba(255, 255, 255, 0.14);
  stroke-width: 1.5;
  stroke-dasharray: 6 8;
}

.rwf__letter {
  will-change: transform;
}

.rwf__stroke {
  stroke: #f4f4f8;
  stroke-width: 13;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: stroke 0.18s ease;
}

.rwf__ball {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 6;
  width: 42px;
  height: 42px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  cursor: pointer;
  touch-action: manipulation;
  box-shadow:
    0 10px 26px rgba(255, 77, 79, 0.36),
    inset -4px -5px 10px rgba(0, 0, 0, 0.25);
  will-change: transform;
}

/* Generous invisible tap target around the ball */
.rwf__ball::before {
  content: '';
  position: absolute;
  inset: -14px;
  border-radius: 999px;
}

.rwf__ball:focus-visible {
  outline: 2px solid #f4f4f8;
  outline-offset: 6px;
}

.rwf__ball-shine {
  position: absolute;
  top: 18%;
  left: 22%;
  width: 28%;
  height: 22%;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.55);
  transform: rotate(-28deg);
  pointer-events: none;
}

.rwf__ripple {
  position: absolute;
  width: 18px;
  height: 18px;
  margin-left: -9px;
  margin-top: -9px;
  border-radius: 999px;
  border: 2px solid #ff4d4f;
  pointer-events: none;
  animation: rwf-ripple 0.55s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes rwf-ripple {
  from {
    opacity: 0.9;
    transform: scale(0.7);
  }
  to {
    opacity: 0;
    transform: scale(4.2);
  }
}

.rwf__colophon {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem 1.5rem;
  padding-top: 1.15rem;
  border-top: 1px solid var(--c-dark-line, #2d2d3a);
  font-family: var(--f-mono);
  font-size: 0.75rem;
  color: var(--c-dark-muted, #b0b0c2);
}

@media (max-width: 900px) {
  .rwf__grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 2.25rem;
  }
}

@media (max-width: 560px) {
  .rwf__cols {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.5rem 1rem;
  }
  .rwf__form {
    flex-direction: column;
    max-width: none;
  }
  .rwf__arena {
    height: 210px;
  }
  .rwf__stroke {
    stroke-width: 16;
  }
}

@media (prefers-reduced-motion: reduce) {
  .rwf__ripple {
    animation: none;
    opacity: 0;
  }
}
`

export default RallyWordmarkFooter
