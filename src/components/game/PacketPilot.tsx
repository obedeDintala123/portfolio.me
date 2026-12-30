import { useCallback, useEffect, useRef, useState } from "react"
import { createGame, type Game, type HudState, type PowerKind } from "./engine"
import { localePath, t, type Locale } from "../../i18n/utils"

type Phase = "idle" | "playing" | "paused" | "over"

const BEST_KEY = "packet-pilot-best"
const POWER_NAMES: Record<PowerKind, string> = {
  cache: "Cache",
  ratelimit: "Rate Limiter",
  loadbalancer: "Load Balancer",
  retry: "Retry",
}

const readBest = () => {
  try {
    return Number.parseInt(localStorage.getItem(BEST_KEY) ?? "0", 10) || 0
  } catch {
    return 0
  }
}

const writeBest = (value: number) => {
  try {
    localStorage.setItem(BEST_KEY, String(value))
  } catch {
    // storage unavailable
  }
}

/** Mirrors the game state on the header status chip (200 / 429 / 503). */
function setHeaderStatus(code: string | null, danger = false) {
  const text = document.querySelector<HTMLElement>("[data-status-text]")
  const dot = document.querySelector<HTMLElement>(".status-chip .status-play")
  if (!text) return
  if (!text.dataset.original) text.dataset.original = text.textContent ?? ""
  if (code === null) {
    text.textContent = text.dataset.original
    if (dot) dot.style.removeProperty("background")
    if (dot) dot.style.removeProperty("box-shadow")
    return
  }
  text.textContent = `${code} · /play`
  if (dot) {
    dot.style.background = danger ? "#dc2626" : ""
    dot.style.boxShadow = danger ? "0 0 0 3px rgb(220 38 38 / 0.2)" : ""
  }
}

export default function PacketPilot({ locale }: { locale: Locale }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const gameRef = useRef<Game | null>(null)
  const [phase, setPhase] = useState<Phase>("idle")
  const [hud, setHud] = useState<HudState>({ score: 0, uptime: 3, layer: "Frontend", powers: [] })
  const [best, setBest] = useState(0)
  const [finalScore, setFinalScore] = useState(0)
  const [newBest, setNewBest] = useState(false)
  const bestRef = useRef(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const [full, setFull] = useState(false)
  const fallbackFullRef = useRef(false)

  // full screen: native Fullscreen API, with a fixed-overlay fallback (iPhone Safari has no element fullscreen)
  const toggleFull = useCallback(() => {
    const el = rootRef.current
    if (!el) return
    if (document.fullscreenElement) {
      void document.exitFullscreen()
      return
    }
    if (fallbackFullRef.current) {
      fallbackFullRef.current = false
      document.documentElement.classList.remove("pp-lock")
      setFull(false)
      return
    }
    if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {
        fallbackFullRef.current = true
        document.documentElement.classList.add("pp-lock")
        setFull(true)
      })
    } else {
      fallbackFullRef.current = true
      document.documentElement.classList.add("pp-lock")
      setFull(true)
    }
    hostRef.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    const onChange = () => setFull(document.fullscreenElement === rootRef.current)
    document.addEventListener("fullscreenchange", onChange)
    return () => {
      document.removeEventListener("fullscreenchange", onChange)
      document.documentElement.classList.remove("pp-lock")
    }
  }, [])

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const stored = readBest()
    bestRef.current = stored
    setBest(stored)
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const game = createGame(
      host,
      {
        onHud: setHud,
        onGameOver: (score) => {
          setFinalScore(score)
          const record = score > bestRef.current
          setNewBest(record)
          if (record) {
            bestRef.current = score
            setBest(score)
            writeBest(score)
          }
          setPhase("over")
        },
      },
      { reducedMotion },
    )
    gameRef.current = game
    return () => {
      game.destroy()
      gameRef.current = null
      setHeaderStatus(null)
    }
  }, [])

  const start = useCallback(() => {
    gameRef.current?.start()
    setNewBest(false)
    setPhase("playing")
    hostRef.current?.focus({ preventScroll: true })
  }, [])

  const pause = useCallback(() => {
    if (gameRef.current?.phase !== "playing") return
    gameRef.current.pause()
    setPhase("paused")
  }, [])

  const resume = useCallback(() => {
    gameRef.current?.resume()
    setPhase("playing")
    hostRef.current?.focus({ preventScroll: true })
  }, [])

  // keyboard: Esc / P toggles pause, Enter starts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "KeyF") {
        const active = document.activeElement
        if (active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement) return
        toggleFull()
        return
      }
      if (e.code === "Escape" && fallbackFullRef.current) {
        toggleFull()
        return
      }
      if (e.code === "Escape" || e.code === "KeyP") {
        if (phase === "playing") pause()
        else if (phase === "paused") resume()
      } else if (e.code === "Enter" && (phase === "idle" || phase === "over")) {
        const active = document.activeElement
        if (active && active !== document.body && !hostRef.current?.contains(active)) return
        e.preventDefault()
        start()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [phase, pause, resume, start, toggleFull])

  // pause when the tab is hidden or the game scrolls out of view
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) pause()
    }
    document.addEventListener("visibilitychange", onVisibility)
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) pause()
    })
    if (hostRef.current) io.observe(hostRef.current)
    return () => {
      document.removeEventListener("visibilitychange", onVisibility)
      io.disconnect()
    }
  }, [pause])

  // header status chip
  useEffect(() => {
    if (phase === "over") setHeaderStatus("503", true)
    else if (phase === "paused") setHeaderStatus("102")
    else if (phase === "playing") setHeaderStatus(hud.uptime <= 1 ? "429" : "200 OK", hud.uptime <= 1)
    else setHeaderStatus(null)
  }, [phase, hud.uptime])

  return (
    <div ref={rootRef} className={`pp${full ? " pp--full" : ""}`}>
      <style>{CSS}</style>
      <div ref={hostRef} className="pp__canvas" tabIndex={-1} data-cursor="PLAY" aria-label="Packet Pilot" role="application" />

      {phase !== "idle" && (
        <div className="pp__hud" aria-hidden={phase !== "playing"}>
          <div className="pp__hud-group">
            <span className="pp__hud-label">REQ</span>
            <strong className="pp__hud-val">{String(hud.score).padStart(6, "0")}</strong>
          </div>
          <div className="pp__hud-group">
            <span className="pp__hud-label">{t(locale, "UPTIME")}</span>
            <span className="pp__lives" aria-label={`${hud.uptime}/3`}>
              {[0, 1, 2].map((i) => (
                <i key={i} className={i < hud.uptime ? "is-on" : ""} />
              ))}
            </span>
          </div>
          <div className="pp__hud-group">
            <span className="pp__hud-label">{t(locale, "LAYER")}</span>
            <strong className={`pp__hud-val pp__layer pp__layer--${hud.layer.toLowerCase()}`}>{hud.layer}</strong>
          </div>
          <div className="pp__hud-group pp__hud-group--right">
            <span className="pp__hud-label">BEST</span>
            <strong className="pp__hud-val">{String(Math.max(best, hud.score)).padStart(6, "0")}</strong>
          </div>
          {hud.powers.length > 0 && (
            <div className="pp__powers">
              {hud.powers.map((p) => (
                <span key={p.kind} className={`pp__power pp__power--${p.kind}`}>
                  {POWER_NAMES[p.kind]} · {p.left}s
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="pp__tools">
        <button
          type="button"
          className="pp__tool"
          onClick={toggleFull}
          aria-pressed={full}
          aria-label={t(locale, full ? "Exit full screen" : "Full screen")}
          title={`${t(locale, full ? "Exit full screen" : "Full screen")} (F)`}
        >
          <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {full ? (
              <path d="M6 2v4H2M10 2v4h4M6 14v-4H2M10 14v-4h4" />
            ) : (
              <path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4" />
            )}
          </svg>
        </button>
        {phase === "playing" && (
          <button type="button" className="pp__tool" onClick={pause} aria-label={t(locale, "Pause")}>
            II
          </button>
        )}
      </div>

      {phase === "idle" && (
        <div className="pp__overlay">
          <div className="pp__card">
            <span className="pp__badge">WS /play · 101 Switching Protocols</span>
            <h2 className="pp__title">Packet Pilot</h2>
            <p className="pp__text">
              {t(locale, "You are a request crossing the network. Dodge or shoot the bugs, take down malicious traffic and keep the service up.")}
            </p>
            <ul className="pp__controls">
              <li className="pp__keys">
                <kbd>↑ ↓ ← →</kbd> / <kbd>WASD</kbd> {t(locale, "move")}
              </li>
              <li className="pp__keys">
                <kbd>{t(locale, "Space")}</kbd> {t(locale, "shoot")} · <kbd>Esc</kbd> {t(locale, "pause")} · <kbd>F</kbd> {t(locale, "full screen")}
              </li>
              <li className="pp__touch">{t(locale, "On touch: drag to fly, shots are automatic.")}</li>
            </ul>
            <div className="pp__actions">
              <button type="button" className="pp__btn" onClick={start}>
                {t(locale, "Send request")} <span aria-hidden="true">→</span>
              </button>
              {!full && (
                <button type="button" className="pp__btn pp__btn--ghost" onClick={toggleFull}>
                  {t(locale, "Play in full screen")}
                </button>
              )}
            </div>
            {best > 0 && <p className="pp__best">BEST · {best}</p>}
          </div>
        </div>
      )}

      {phase === "paused" && (
        <div className="pp__overlay">
          <div className="pp__card pp__card--compact">
            <span className="pp__badge">GET /game/status → {"{ paused: true }"}</span>
            <h2 className="pp__title">{t(locale, "Paused")}</h2>
            <button type="button" className="pp__btn" onClick={resume}>
              {t(locale, "Resume")} <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      )}

      {phase === "over" && (
        <div className="pp__overlay">
          <div className="pp__card">
            <span className="pp__badge pp__badge--error">503 Service Unavailable</span>
            <h2 className="pp__title">{t(locale, "The service went down")}</h2>
            <p className="pp__score">
              <span>{t(locale, "Requests served")}</span>
              <strong>{finalScore}</strong>
            </p>
            {newBest ? <p className="pp__best pp__best--new">{t(locale, "New record!")}</p> : <p className="pp__best">BEST · {best}</p>}
            <div className="pp__actions">
              <button type="button" className="pp__btn" onClick={start}>
                {t(locale, "Retry")} <span aria-hidden="true">↻</span>
              </button>
              <a className="pp__link" href={localePath(locale, "/#contact")}>
                {t(locale, "Let's build something real")} →
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const CSS = `
.pp {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-radius: inherit;
  color: #f4f4f8;
  font-family: var(--f-body);
}
.pp__canvas {
  position: absolute;
  inset: 0;
  outline: none;
  touch-action: none;
  user-select: none;
}
.pp__hud {
  position: absolute;
  inset: 0 0 auto 0;
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 0.6rem 1.4rem;
  padding: 0.9rem 1rem;
  pointer-events: none;
  font-family: var(--f-mono);
}
.pp__hud-group { display: flex; flex-direction: column; gap: 0.15rem; }
.pp__hud-group--right { margin-left: auto; text-align: right; }
.pp__hud-label { font-size: 0.62rem; letter-spacing: 0.12em; color: #b0b0c2; }
.pp__hud-val { font-size: 0.95rem; font-weight: 600; letter-spacing: 0.04em; }
.pp__layer--frontend { color: #a9a6ff; }
.pp__layer--api { color: #5fd8ea; }
.pp__layer--database { color: #f8c063; }
.pp__lives { display: flex; gap: 0.3rem; padding-top: 0.25rem; }
.pp__lives i {
  width: 0.75rem;
  height: 0.75rem;
  border-radius: 3px;
  border: 1.5px solid #4ade80;
  background: transparent;
}
.pp__lives i.is-on { background: #4ade80; box-shadow: 0 0 10px rgb(74 222 128 / 0.5); }
.pp__powers { flex-basis: 100%; display: flex; flex-wrap: wrap; gap: 0.4rem; }
.pp__power {
  font-size: 0.68rem;
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
  border: 1px solid currentColor;
  background: rgb(14 14 19 / 0.6);
}
.pp__power--cache { color: #5fd8ea; }
.pp__power--ratelimit { color: #a9a6ff; }
.pp__power--loadbalancer { color: #4ade80; }
.pp__tools {
  position: absolute;
  right: 0.9rem;
  bottom: 0.9rem;
  z-index: 3;
  display: flex;
  gap: 0.5rem;
}
.pp__tool {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 8px;
  border: 1px solid #3a3a4a;
  background: rgb(14 14 19 / 0.7);
  color: #f4f4f8;
  font-family: var(--f-mono);
  font-weight: 700;
  font-size: 0.8rem;
  cursor: pointer;
  transition: border-color 0.2s ease, background 0.2s ease;
}
.pp__tool:hover, .pp__tool:focus-visible { border-color: #8f8bff; background: rgb(91 86 214 / 0.25); }
.pp--full {
  background: #0e0e13;
  border-radius: 0;
}
.pp--full:not(:fullscreen) {
  position: fixed;
  inset: 0;
  z-index: 10000;
  width: 100vw;
  height: 100dvh;
}
:root.pp-lock, :root.pp-lock body { overflow: hidden; }
html.has-inverted-cursor .pp--full,
html.has-inverted-cursor .pp--full * { cursor: auto !important; }
html.has-inverted-cursor .pp--full button,
html.has-inverted-cursor .pp--full a { cursor: pointer !important; }
.pp__btn--ghost { background: transparent; border-color: #3a3a4a; color: #f4f4f8; }
.pp__overlay {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 1rem;
  background: radial-gradient(circle at center, rgb(14 14 19 / 0.45), rgb(14 14 19 / 0.82));
}
.pp__card {
  width: min(100%, 30rem);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.9rem;
  padding: clamp(1.25rem, 1rem + 1.5vw, 2rem);
  border-radius: 10px;
  border: 1.5px solid #3a3a4a;
  background: rgb(27 27 34 / 0.92);
  box-shadow: 6px 6px 0 rgb(91 86 214 / 0.35);
}
.pp__card--compact { align-items: center; text-align: center; width: min(100%, 22rem); }
.pp__badge {
  font-family: var(--f-mono);
  font-size: 0.68rem;
  padding: 0.22rem 0.55rem;
  border-radius: 5px;
  background: rgb(91 86 214 / 0.2);
  border: 1px solid rgb(143 139 255 / 0.4);
  color: #c7c5ff;
}
.pp__badge--error { background: rgb(220 38 38 / 0.18); border-color: rgb(255 77 79 / 0.45); color: #ffb3b4; }
.pp__title {
  font-size: clamp(1.8rem, 1.3rem + 2vw, 2.6rem);
  font-weight: 600;
  letter-spacing: -0.04em;
  line-height: 1;
}
.pp__text { color: #c9c9d6; font-size: 0.92rem; line-height: 1.5; }
.pp__controls {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 0.4rem;
  font-size: 0.82rem;
  color: #b0b0c2;
}
.pp__controls kbd {
  font-family: var(--f-mono);
  font-size: 0.72rem;
  padding: 0.1rem 0.4rem;
  border-radius: 4px;
  border: 1px solid #3a3a4a;
  background: #121216;
  color: #f4f4f8;
}
.pp__btn {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  min-height: 46px;
  padding: 0 1.3rem;
  border-radius: 6px;
  border: 1.5px solid #5b56d6;
  background: #5b56d6;
  color: #fff;
  font-weight: 500;
  font-size: 0.92rem;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
}
.pp__btn:hover, .pp__btn:focus-visible { background: #f4f4f8; border-color: #f4f4f8; color: #121216; }
.pp__btn:active { transform: scale(0.97); }
.pp__best { font-family: var(--f-mono); font-size: 0.75rem; color: #b0b0c2; }
.pp__best--new { color: #4ade80; }
.pp__score { display: flex; flex-direction: column; gap: 0.2rem; font-family: var(--f-mono); }
.pp__score span { font-size: 0.7rem; letter-spacing: 0.1em; color: #b0b0c2; text-transform: uppercase; }
.pp__score strong { font-size: 2rem; font-weight: 600; }
.pp__actions { display: flex; flex-wrap: wrap; align-items: center; gap: 1rem; }
.pp__link { font-size: 0.88rem; color: #d6d4ff; border-bottom: 1px solid rgb(214 212 255 / 0.45); }
.pp__touch { display: none; }
@media (hover: none) {
  .pp__touch { display: list-item; }
  .pp__keys { display: none; }
}
@media (max-width: 560px) {
  .pp__hud { gap: 0.5rem 0.9rem; padding: 0.7rem; }
  .pp__hud-val { font-size: 0.82rem; }
}
`
