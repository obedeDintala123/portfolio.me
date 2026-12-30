// Carmelo Bisignano-inspired motion language: elements surface out of depth
// (fade + slight scale-down + blur-to-sharp) instead of generic slide-ups.
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { SplitText } from "gsap/SplitText"
import { prefersReducedMotion } from "./env"

gsap.registerPlugin(ScrollTrigger, SplitText)

export const SURFACE_FROM = { opacity: 0, scale: 1.06, filter: "blur(10px)" }
export const SURFACE_TO = { opacity: 1, scale: 1, filter: "blur(0px)", ease: "power3.out" }
export const LINE_FROM = {
  opacity: 0,
  scale: 1.1,
  filter: "blur(12px)",
  transformOrigin: "0% 60%",
}

function splitTween(el: HTMLElement, isIntro: boolean) {
  const delay = parseFloat(el.dataset.delay || "0")
  const s = { tween: undefined as gsap.core.Tween | undefined, done: false, requested: false }

  if (matchMedia("(max-width: 767px)").matches) {
    gsap.set(el, { visibility: "visible" })
    s.tween = gsap.fromTo(el, LINE_FROM, {
      ...SURFACE_TO,
      duration: 0.85,
      delay,
      paused: isIntro,
      clearProps: "filter,scale",
      scrollTrigger: isIntro ? undefined : { trigger: el, start: "top 88%", once: true },
      onComplete: () => { s.done = true },
    })
    return () => {
      s.requested = true
      s.tween?.play()
    }
  }

  SplitText.create(el, {
    type: "lines",
    autoSplit: true,
    linesClass: "split-line",
    onSplit(self) {
      gsap.set(el, { visibility: "visible" })
      if (s.done) return
      s.tween = gsap.fromTo(self.lines, LINE_FROM, {
        ...SURFACE_TO,
        duration: 1.05,
        stagger: 0.09,
        delay,
        paused: isIntro && !s.requested,
        clearProps: "filter,scale",
        onComplete: () => {
          s.done = true
        },
        scrollTrigger: isIntro ? undefined : { trigger: el, start: "top 88%", once: true },
      })
      return s.tween
    },
  })

  return () => {
    s.requested = true
    s.tween?.play()
  }
}

function blockTween(el: HTMLElement, paused: boolean) {
  const delay = parseFloat(el.dataset.delay || "0")
  const kind = el.dataset.reveal || "up"

  gsap.set(el, { visibility: "visible" })

  if (kind === "clip") {
    return gsap.fromTo(
      el,
      { clipPath: "inset(10% 6% 10% 6% round 8px)", opacity: 0.2 },
      {
        clipPath: "inset(0% 0% 0% 0% round 8px)",
        opacity: 1,
        duration: 1.25,
        ease: "expo.out",
        delay,
        paused,
        scrollTrigger: paused ? undefined : { trigger: el, start: "top 88%", once: true },
      },
    )
  }

  return gsap.fromTo(
    el,
    SURFACE_FROM,
    {
      ...SURFACE_TO,
      duration: 0.95,
      delay,
      paused,
      clearProps: "filter,scale",
      scrollTrigger: paused ? undefined : { trigger: el, start: "top 90%", once: true },
    },
  )
}

export function initReveals(root: ParentNode = document) {
  const intro = gsap.timeline({ paused: true })
  if (prefersReducedMotion()) return intro

  root.querySelectorAll<HTMLElement>("[data-split]").forEach((el) => {
    const isIntro = el.hasAttribute("data-intro")
    const play = splitTween(el, isIntro)
    if (isIntro) intro.add(play, 0)
  })

  const scrollBlocks: HTMLElement[] = []
  root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
    const isIntro = el.hasAttribute("data-intro")
    if (isIntro) {
      const t = blockTween(el, true)
      intro.add(() => {
        t.play()
      }, 0)
    } else if (el.dataset.reveal === "clip") {
      blockTween(el, false)
    } else {
      scrollBlocks.push(el)
    }
  })

  // Batched depth-surface reveals matching carmelobisignano.com
  if (scrollBlocks.length) {
    gsap.set(scrollBlocks, { ...SURFACE_FROM, visibility: "visible" })
    ScrollTrigger.batch(scrollBlocks, {
      start: "top 90%",
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, {
          ...SURFACE_TO,
          duration: 0.95,
          stagger: 0.08,
          overwrite: true,
          clearProps: "filter,scale",
        }),
    })
  }

  root.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
    if (matchMedia("(max-width: 767px)").matches) return
    const amount = parseFloat(el.dataset.parallax || "0.08")
    gsap.set(el, { y: 0, yPercent: -amount * 100 })
    gsap.fromTo(
      el,
      { yPercent: -amount * 100 },
      {
        yPercent: amount * 100,
        ease: "none",
        scrollTrigger: {
          trigger: el.parentElement || el,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      },
    )
  })

  return intro
}
