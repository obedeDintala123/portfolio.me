import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { SplitText } from "gsap/SplitText"
import {
  ease,
  isMobile,
  isTouch,
  onPage,
  onScroll,
  prefersReducedMotion,
  setLoaderExit,
  setLoaderFormat,
  setTransition,
  startScroll,
  stopScroll,
} from "../engine"

gsap.registerPlugin(ScrollTrigger, SplitText)

const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_-:"

function scrambleTo(el: HTMLElement | null, target: string, duration = 0.48) {
  if (!el) return
  if (prefersReducedMotion()) {
    el.textContent = target
    return
  }
  const obj = { p: 0 }
  el.setAttribute("aria-label", target)
  return gsap.to(obj, {
    p: 1,
    duration,
    ease: "none",
    overwrite: true,
    onUpdate: () => {
      const done = Math.floor(obj.p * target.length)
      let out = target.slice(0, done)
      for (let i = done; i < target.length; i++) {
        const ch = target[i]
        out += ch === " " || ch === "/" ? ch : SCRAMBLE_CHARS[(Math.random() * SCRAMBLE_CHARS.length) | 0]
      }
      el.textContent = out
    },
    onComplete: () => {
      el.textContent = target
    },
  })
}

let pendingRoute = "/"
const idle = { t: 0, x: 0, y: 0 }

export function setupMotion() {
  // 1. Custom Excalidraw Loader (<= 1.6s real asset progress)
  setLoaderFormat((p) => `${String(Math.round(p)).padStart(3, "0")}ms`)
  setLoaderExit((root) => {
    const card = root.querySelector(".loader__card")
    return gsap
      .timeline()
      .to(card, { y: -18, scale: 0.97, autoAlpha: 0, duration: 0.24, ease: ease.inOut })
      .to(root, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.36, ease: ease.inOut }, "-=0.1")
  })

  // 2. Capture target route for Carmelo-inspired HTTP Scramble Page Transition
  document.addEventListener(
    "click",
    (e) => {
      const a = (e.target as HTMLElement)?.closest("a[href]") as HTMLAnchorElement | null
      if (!a) return
      const href = a.getAttribute("href") || ""
      if (href.startsWith("/") && !href.startsWith("//")) {
        pendingRoute = href.replace(/\/$/, "") || "/"
      }
    },
    true,
  )

  setTransition({
    leave: (c) => {
      const panel = c.querySelector<HTMLElement>(".curtain__panel")
      const label = c.querySelector<HTMLElement>("[data-curtain-route]")
      const status = c.querySelector<HTMLElement>("[data-curtain-status]")
      const reqText = `GET ${pendingRoute}`
      if (status) status.textContent = "DISPATCHING..."
      if (label) label.textContent = reqText
      const tl = gsap
        .timeline()
        .set(c, { autoAlpha: 1 })
        .fromTo(panel, { yPercent: 100 }, { yPercent: 0, duration: 0.52, ease: ease.inOut })
      scrambleTo(label, reqText, 0.36)
      return tl
    },
    enter: (c) => {
      const panel = c.querySelector<HTMLElement>(".curtain__panel")
      const label = c.querySelector<HTMLElement>("[data-curtain-route]")
      const status = c.querySelector<HTMLElement>("[data-curtain-status]")
      if (status) status.textContent = "200 OK · RENDERED"
      scrambleTo(label, `GET ${location.pathname.replace(/\/$/, "") || "/"}`, 0.28)
      return gsap
        .timeline()
        .to(panel, { yPercent: -100, duration: 0.62, ease: ease.inOut, delay: 0.14 })
        .set(c, { autoAlpha: 0 })
    },
  })

  // 3. One-clock Idle & Pointer Driver (Excalidraw status coordinates + packet pulse)
  if (!prefersReducedMotion()) {
    const aim = { x: 0, y: 0 }
    if (!isTouch()) {
      addEventListener(
        "pointermove",
        (e) => {
          aim.x = e.clientX
          aim.y = e.clientY
        },
        { passive: true },
      )
    }
    const coordEl = () => document.querySelector<HTMLElement>("[data-hud-coords]")
    const pulseEls: SVGElement[] = []
    const idleDots: SVGCircleElement[] = []
    const refreshPulses = () => {
      pulseEls.length = 0
      idleDots.length = 0
      document.querySelectorAll<SVGElement>("[data-idle-pulse]").forEach((el) => pulseEls.push(el))
      document.querySelectorAll<SVGCircleElement>("[data-hero-packet]").forEach((el) => idleDots.push(el))
    }

    let lastCoord = 0
    gsap.ticker.add((t) => {
      idle.t = t
      const r = gsap.ticker.deltaRatio()
      const k = 1 - Math.pow(0.92, r)
      idle.x += (aim.x - idle.x) * k
      idle.y += (aim.y - idle.y) * k

      // Throttle coordinate text DOM update (~20fps)
      if (t - lastCoord > 0.05) {
        lastCoord = t
        const el = coordEl()
        if (el && !isTouch()) {
          el.textContent = `x:${Math.round(idle.x)}  y:${Math.round(idle.y)}  zoom:100%`
        }
      }

      // Breathe the active packet pulse continuously on the single clock
      for (const el of pulseEls) {
        el.style.strokeDashoffset = `${-(t * 52) % 240}`
      }
      // Smoothly travel the hero request packet down the connector arrow
      for (const dot of idleDots) {
        const cy = 6 + ((t * 28) % 40)
        dot.setAttribute("cy", cy.toFixed(1))
      }
    })

    onPage(() => {
      refreshPulses()
      return () => {
        pulseEls.length = 0
        idleDots.length = 0
      }
    })
  }

  // 4. Global Scroll Progress Bar + Route Readout + Dark Footer Theme Switch
  onScroll(({ progress }) => {
    const progBar = document.querySelector<HTMLElement>("[data-page-progress]")
    if (progBar) gsap.set(progBar, { scaleX: progress })

    const pct = Math.round(progress * 100)
    const hud = document.querySelector<HTMLElement>("[data-hud-route]")
    const path = location.pathname.replace(/\/$/, "") || "/"
    if (hud) {
      let label = `ROUTE: ${path}`
      if (path === "/") {
        const footer = document.getElementById("contact")
        const system = document.getElementById("system")
        const work = document.getElementById("work")
        const check = innerHeight * 0.55
        if (footer && footer.getBoundingClientRect().top < check) label = "POST /contact"
        else if (system && system.getBoundingClientRect().top < check) label = "GET /system"
        else if (work && work.getBoundingClientRect().top < check) label = "GET /work"
        else label = "GET /"
      }
      hud.textContent = `${label} · ${String(pct).padStart(2, "0")}%`
    }

    // Switch fixed chrome ink when dark whiteboard footer covers top/bottom
    const darkFooter = document.querySelector<HTMLElement>("[data-dark-zone]")
    if (darkFooter) {
      const r = darkFooter.getBoundingClientRect()
      document.documentElement.classList.toggle("is-dark", r.top < innerHeight * 0.14)
    } else {
      document.documentElement.classList.remove("is-dark")
    }

    // Keep hero ultra-minimal: show floating canvas HUD only after scrolling past the hero
    document.documentElement.classList.toggle("is-past-hero", scrollY > innerHeight * 0.5)
  })

  // 5. Page-level modules (registered once, cleanly reverted on every route swap)
  registerMobileMenu()
  registerHeroScroll()
  registerWorksCinematic()
  registerScrollIntro()
  registerWorkSection()
  registerRepoFilters()
  registerStoryScroll()
  registerSystemStage()
  registerTitleDrift()
  registerMarquee()
  registerContactActions()
  registerScrambleOnView()

  // Strip settled filter: blur(0px) so elements stop forcing GPU compositing passes (carmelobisignano.com)
  if (!prefersReducedMotion()) {
    setInterval(() => {
      document.querySelectorAll<HTMLElement>('[style*="blur(0px)"]').forEach((el) => {
        if (el.style.filter === "blur(0px)" && !gsap.isTweening(el)) {
          el.style.filter = "none"
        }
      })
    }, 450)
  }
}

function registerMobileMenu() {
  onPage(() => {
    const btn = document.querySelector<HTMLButtonElement>("[data-menu-open]")
    const closeBtn = document.querySelector<HTMLButtonElement>("[data-menu-close]")
    const menu = document.getElementById("mobile-menu")
    if (!btn || !menu) return

    const links = () => [...menu.querySelectorAll<HTMLElement>("a, button")]
    const open = () => {
      menu.hidden = false
      btn.setAttribute("aria-expanded", "true")
      stopScroll()
      closeBtn?.focus()
    }
    const close = () => {
      menu.hidden = true
      btn.setAttribute("aria-expanded", "false")
      startScroll()
      btn.focus()
    }
    const onKey = (e: KeyboardEvent) => {
      if (menu.hidden) return
      if (e.key === "Escape") {
        e.preventDefault()
        close()
      } else if (e.key === "Tab") {
        const items = links()
        if (!items.length) return
        const first = items[0]
        const last = items[items.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    const onLinkClick = () => {
      menu.hidden = true
      btn.setAttribute("aria-expanded", "false")
      startScroll()
    }

    btn.addEventListener("click", open)
    closeBtn?.addEventListener("click", close)
    menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", onLinkClick))
    document.addEventListener("keydown", onKey)

    return () => {
      btn.removeEventListener("click", open)
      closeBtn?.removeEventListener("click", close)
      document.removeEventListener("keydown", onKey)
    }
  })
}

function registerHeroScroll() {
  onPage(() => {
    const hero = document.querySelector<HTMLElement>("[data-hero-stage]")
    if (!hero) return

    // Live Angola local clock (Africa/Luanda)
    const clockEl = hero.querySelector<HTMLElement>("[data-live-clock]")
    const updateClock = () => {
      if (!clockEl) return
      try {
        clockEl.textContent = new Intl.DateTimeFormat("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          timeZone: "Africa/Luanda",
        }).format(new Date())
      } catch {
        clockEl.textContent = "WAT"
      }
    }
    updateClock()
    const clockTimer = setInterval(updateClock, 30000)

    // Cycling typewriter role eyebrow (carmelobisignano.com)
    const typeEl = hero.querySelector<HTMLElement>("[data-hero-type]")
    let typerStop = false
    let typerTimer: ReturnType<typeof setTimeout> | undefined
    if (typeEl && !prefersReducedMotion()) {
      const roles = ["Obede Dintala", "Software Engineer", "Full-Stack Developer", "API Designer"]
      let rIdx = 0
      let cIdx = roles[0].length
      let deleting = true
      const step = () => {
        if (typerStop) return
        const word = roles[rIdx]
        if (deleting) {
          cIdx--
          typeEl.textContent = word.slice(0, cIdx)
          if (cIdx <= 0) {
            deleting = false
            rIdx = (rIdx + 1) % roles.length
            typerTimer = setTimeout(step, 320)
            return
          }
          typerTimer = setTimeout(step, 34)
        } else {
          cIdx++
          typeEl.textContent = word.slice(0, cIdx)
          if (cIdx >= word.length) {
            deleting = true
            typerTimer = setTimeout(step, 2200)
            return
          }
          typerTimer = setTimeout(step, 62)
        }
      }
      typerTimer = setTimeout(step, 2100)
    }

    if (prefersReducedMotion()) {
      return () => {
        clearInterval(clockTimer)
        typerStop = true
        if (typerTimer) clearTimeout(typerTimer)
      }
    }

    // Subtle pointer parallax on background sketch arcs
    const ambient = hero.querySelector<SVGElement>("[data-hero-ambient]")
    const onMove = (e: PointerEvent) => {
      if (!ambient || isTouch()) return
      const nx = e.clientX / innerWidth - 0.5
      const ny = e.clientY / innerHeight - 0.5
      gsap.to(ambient, { x: nx * 24, y: ny * 18, duration: 1.1, ease: "power3.out", overwrite: "auto" })
    }
    addEventListener("pointermove", onMove, { passive: true })

    // Carmelo Bisignano hero exit: gentle lift & fade as you descend into Selected projects
    const heroInner = hero.querySelector<HTMLElement>(".hero__grid") ?? hero.querySelector<HTMLElement>(".hero__inner")
    // Mobile keeps the hero static while scrolling (no scroll-scrubbed exit)
    if (heroInner && !isMobile()) {
      gsap.to(heroInner, {
        yPercent: -12,
        opacity: 0.14,
        ease: "none",
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      })
    }
    if (ambient && !isMobile()) {
      gsap.to(ambient, {
        scale: 1.12,
        yPercent: 8,
        ease: "none",
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      })
    }

    return () => {
      clearInterval(clockTimer)
      typerStop = true
      if (typerTimer) clearTimeout(typerTimer)
      removeEventListener("pointermove", onMove)
    }
  })
}

function registerStoryScroll() {
  onPage(() => {
    const story = document.querySelector<HTMLElement>("[data-story]")
    const line = story?.querySelector<HTMLElement>("[data-story-line]")
    const bar = story?.querySelector<HTMLElement>("[data-story-bar]")
    // Mobile: plain readable text, no pinned word-by-word scrub
    if (!story || !line || prefersReducedMotion() || isMobile()) return

    const split = SplitText.create(line, { type: "words", wordsClass: "story__w" })
    const tl = gsap.timeline({ defaults: { ease: "none" } })

    // Words surface word-by-word from a faint blurred ghost to full sharp ink
    tl.fromTo(
      split.words,
      { opacity: 0.1, filter: "blur(6px)" },
      { opacity: 1, filter: "blur(0px)", duration: 0.35, stagger: 0.06 },
    )
    tl.to({}, { duration: 0.4 }) // brief reading hold before unpinning

    ScrollTrigger.create({
      trigger: story,
      animation: tl,
      start: "top top",
      end: "+=135%",
      pin: true,
      scrub: 0.8,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        if (bar) gsap.set(bar, { scaleX: self.progress })
      },
    })
  })
}

function registerTitleDrift() {
  onPage(() => {
    if (prefersReducedMotion() || isMobile()) return
    gsap.utils.toArray<HTMLElement>(".section-title").forEach((t) => {
      if (t.closest("[data-story]")) return
      gsap.fromTo(
        t,
        { y: 34 },
        {
          y: -20,
          ease: "none",
          scrollTrigger: { trigger: t, start: "top bottom", end: "bottom top", scrub: true },
        },
      )
    })
  })
}

function registerWorkSection() {
  onPage(() => {
    const section = document.querySelector<HTMLElement>("[data-work-section]")
    if (!section) return

    const btns = section.querySelectorAll<HTMLButtonElement>("[data-view-btn]")
    const grid = section.querySelector<HTMLElement>("[data-work-grid]")

    const setView = (mode: "previews" | "diagrams") => {
      btns.forEach((b) => {
        const active = b.dataset.viewBtn === mode
        b.setAttribute("aria-pressed", String(active))
        b.classList.toggle("is-active", active)
      })
      if (grid) {
        grid.dataset.cardMode = mode
        requestAnimationFrame(() => ScrollTrigger.refresh())
      }
    }

    btns.forEach((b) => {
      b.addEventListener("click", () => {
        setView((b.dataset.viewBtn as "previews" | "diagrams") || "previews")
      })
    })
  })
}

function registerWorksCinematic() {
  registerScrollCurtain("[data-works-curtain]", "[data-works-giant]", "[data-works-content]")
}

function registerScrollIntro() {
  registerScrollCurtain("[data-scroll-intro]", "[data-scroll-intro-giant]", "[data-scroll-intro-content]")
}

function registerScrollCurtain(sectionSelector: string, giantSelector: string, contentSelector: string) {
  onPage(() => {
    const section = document.querySelector<HTMLElement>(sectionSelector)
    const giant = section?.querySelector<HTMLElement>(giantSelector)
    const content = section?.querySelectorAll<HTMLElement>(contentSelector)
    if (
      !section ||
      !giant ||
      !content?.length ||
      isMobile() ||
      prefersReducedMotion()
    ) return

    gsap.fromTo(
      giant,
      { y: "6vh", scale: 0.9, opacity: 0.35 },
      {
        y: "0vh",
        scale: 1,
        opacity: 1,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom top",
          scrub: 1,
        },
      },
    )

    gsap.fromTo(
      content,
      { y: 24, autoAlpha: 0.72 },
      {
        y: 0,
        autoAlpha: 1,
        stagger: 0.15,
        ease: "power3.out",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom top",
          scrub: 1,
        },
      },
    )
  })
}

function registerRepoFilters() {
  onPage(() => {
    const filterBar = document.querySelector<HTMLElement>("[data-repo-filters]")
    const cards = [...document.querySelectorAll<HTMLElement>("[data-repo-card]")]
    if (!filterBar || !cards.length) return

    const buttons = [...filterBar.querySelectorAll<HTMLButtonElement>("[data-filter-btn]")]
    const apply = (cat: string) => {
      buttons.forEach((b) => {
        const active = b.dataset.filterBtn === cat
        b.classList.toggle("is-active", active)
        b.setAttribute("aria-pressed", String(active))
      })
      cards.forEach((card) => {
        const show = cat === "All" || card.dataset.category === cat
        card.hidden = !show
      })
      requestAnimationFrame(() => ScrollTrigger.refresh())
    }

    buttons.forEach((b) => {
      b.addEventListener("click", () => apply(b.dataset.filterBtn || "All"))
    })
  })
}

function registerSystemStage() {
  onPage(() => {
    const section = document.querySelector<HTMLElement>("[data-stepper]")
    if (!section) return

    const panels = [...section.querySelectorAll<HTMLElement>("[data-step-panel]")]
    const arts = [...section.querySelectorAll<SVGSVGElement>("[data-step-art]")]
    const dots = [...section.querySelectorAll<HTMLButtonElement>("[data-stepper-dot]")]
    const ticks = [...section.querySelectorAll<HTMLElement>("[data-ruler-tick]")]
    const lead = section.querySelector<HTMLElement>("[data-goo-lead]")
    const tail = section.querySelector<HTMLElement>("[data-goo-tail]")
    const counter = section.querySelector<HTMLElement>("[data-stepper-num]")
    const ruler = section.querySelector<HTMLElement>("[data-stepper-ruler]")
    const total = panels.length
    if (!total) return

    // Mobile: every step is listed vertically as plain text (see SystemTopology CSS)
    if (isMobile()) {
      panels.forEach((p) => p.setAttribute("aria-hidden", "false"))
      return
    }

    // Precompute stroke lengths for self-drawing line-art SVGs
    const artStrokes = arts.map((svg) => {
      const shapes = [...svg.querySelectorAll<SVGGeometryElement>(".draw")]
      return shapes.map((el) => {
        let len = 300
        try {
          if (typeof el.getTotalLength === "function") len = Math.max(1, el.getTotalLength())
        } catch {
          len = 300
        }
        el.style.strokeDasharray = `${len}`
        el.style.strokeDashoffset = "0"
        return { el, len }
      })
    })

    let activeIdx = 0
    let targetProgress = 0
    let tailProgress = 0
    let st: ScrollTrigger | null = null

    const setActiveStep = (idx: number) => {
      const clamped = Math.max(0, Math.min(total - 1, idx))
      activeIdx = clamped
      panels.forEach((p, i) => {
        const on = i === clamped
        p.classList.toggle("is-active", on)
        p.setAttribute("aria-hidden", String(!on))
      })
      arts.forEach((a, i) => a.classList.toggle("is-active", i === clamped))
      dots.forEach((d, i) => {
        const on = i === clamped
        d.classList.toggle("is-active", on)
        d.setAttribute("aria-selected", String(on))
      })
      if (counter) counter.textContent = String(clamped + 1).padStart(2, "0")
    }

    const drawArtProgress = (stepIdx: number, localP: number) => {
      const strokes = artStrokes[stepIdx]
      if (!strokes) return
      const n = strokes.length
      strokes.forEach((item, i) => {
        const start = (i / n) * 0.55
        const end = start + 0.45
        const t = Math.max(0, Math.min(1, (localP - start) / (end - start)))
        item.el.style.strokeDashoffset = `${(1 - t) * item.len}`
      })
    }

    const renderRuler = (pLead: number, pTail: number) => {
      const width = ruler?.clientWidth || 1
      if (lead) lead.style.transform = `translate3d(${pLead * width}px, 0, 0)`
      if (tail) tail.style.transform = `translate3d(${pTail * width}px, 0, 0)`
      const lastTick = Math.max(1, ticks.length - 1)
      ticks.forEach((tick, i) => {
        const pos = i / lastTick
        const dist = Math.abs(pos - pLead)
        const swell = Math.max(0, 1 - dist / 0.1)
        tick.style.transform = `scaleY(${1 + swell * 1.45})`
        tick.style.backgroundColor = swell > 0.35 ? "#5b56d6" : ""
      })
    }

    // Reduced motion or narrow screens: clickable tabs with instant full line-art
    const isDesktopPinned = () => innerWidth >= 901 && !prefersReducedMotion()

    if (!isDesktopPinned()) {
      setActiveStep(0)
      renderRuler(0, 0)
      dots.forEach((dot, i) => {
        dot.addEventListener("click", () => {
          setActiveStep(i)
          const p = i / Math.max(1, total - 1)
          targetProgress = p
          tailProgress = p
          renderRuler(p, p)
          drawArtProgress(i, 1)
        })
      })
      return
    }

    // Desktop scroll-driven pinned Process Stepper Line Art
    const onTick = () => {
      tailProgress += (targetProgress - tailProgress) * 0.16
      renderRuler(targetProgress, tailProgress)
    }
    gsap.ticker.add(onTick)

    const updateFromProgress = (progress: number) => {
      targetProgress = progress
      const scaled = progress * (total - 0.0001)
      const idx = Math.max(0, Math.min(total - 1, Math.floor(scaled)))
      const localP = Math.min(1, (scaled - idx) * 1.35 + 0.18)
      if (idx !== activeIdx) setActiveStep(idx)
      drawArtProgress(idx, localP)
    }

    st = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: `+=${total * 62}%`,
      pin: true,
      scrub: 0.65,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => updateFromProgress(self.progress),
    })

    // Initialize first frame cleanly drawn enough to read immediately
    setActiveStep(0)
    drawArtProgress(0, 0.92)
    renderRuler(0, 0)

    dots.forEach((dot, i) => {
      dot.addEventListener("click", () => {
        if (!st) return
        const targetP = i / Math.max(1, total - 1)
        const y = st.start + (st.end - st.start) * (targetP * 0.95 + 0.02)
        window.scrollTo({ top: y, behavior: "smooth" })
      })
    })

    return () => {
      gsap.ticker.remove(onTick)
      st?.kill()
    }
  })
}

function registerMarquee() {
  onPage(() => {
    const track = document.querySelector<HTMLElement>("[data-marquee] [data-track]")
    if (!track || prefersReducedMotion()) return
    const loop = gsap.to(track, { xPercent: -50, ease: "none", duration: 30, repeat: -1 })
    const off = onScroll(({ velocity }) => {
      const dir = velocity < 0 ? -1 : 1
      gsap.to(loop, {
        timeScale: dir * (1 + Math.min(Math.abs(velocity) / 9, 4)),
        duration: 0.45,
        overwrite: true,
      })
    })
    return () => {
      off()
    }
  })
}

function registerContactActions() {
  onPage(() => {
    const copyBtns = document.querySelectorAll<HTMLButtonElement>("[data-copy-email]")
    copyBtns.forEach((btn) => {
      const onClick = async () => {
        const email = btn.dataset.copyEmail || "obededintala@gmail.com"
        const label = btn.querySelector<HTMLElement>("[data-copy-label]")
        try {
          await navigator.clipboard.writeText(email)
        } catch {
          // fallback ignored
        }
        if (label) {
          const orig = label.textContent || "Copy email"
          scrambleTo(label, "200 COPIED!", 0.38)
          setTimeout(() => {
            scrambleTo(label, orig, 0.42)
          }, 2100)
        }
      }
      btn.addEventListener("click", onClick)
    })

    const topBtn = document.querySelector<HTMLButtonElement>("[data-scroll-top]")
    topBtn?.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" })
    })
  })
}

function registerScrambleOnView() {
  onPage(() => {
    if (prefersReducedMotion()) return
    document.querySelectorAll<HTMLElement>("[data-scramble]").forEach((el) => {
      const final = el.textContent?.trim() || ""
      if (!final) return
      ScrollTrigger.create({
        trigger: el,
        start: "top 92%",
        once: true,
        onEnter: () => scrambleTo(el, final, 0.48),
      })
    })
  })
}
