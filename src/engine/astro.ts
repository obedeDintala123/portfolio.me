// Fix same-page anchor links & hash scrolling on route changes (ClientRouter + Lenis)
import { boot, cleanup, enter, leave, syncFlags } from "./index"
import { scrollToTarget } from "./scroll"
import { initPreferences, syncPreferences } from "./preferences"

let navigating = false
let targetHash = ""

export function start(setup?: () => void) {
  // Intercept same-page links cleanly so Astro ClientRouter doesn't flash the curtain or lose the hash target
  document.addEventListener(
    "click",
    (e) => {
      const a = (e.target as HTMLElement)?.closest("a[href]") as HTMLAnchorElement | null
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return
      const raw = a.getAttribute("href") || ""
      if (!raw || raw.startsWith("mailto:") || raw.startsWith("tel:") || raw.startsWith("http")) return

      const url = new URL(a.href, location.origin)
      if (url.origin !== location.origin) return

      const curPath = location.pathname.replace(/\/$/, "") || "/"
      const nextPath = url.pathname.replace(/\/$/, "") || "/"

      if (curPath === nextPath) {
        if (url.hash) {
          const target = document.getElementById(decodeURIComponent(url.hash.slice(1)))
          if (target) {
            e.preventDefault()
            e.stopPropagation()
            scrollToTarget(target)
            history.pushState(null, "", url.hash)
          }
        } else {
          // Clicking Home while already on Home scrolls cleanly back to top
          e.preventDefault()
          e.stopPropagation()
          scrollToTarget(0)
          history.pushState(null, "", url.pathname)
        }
      } else {
        targetHash = url.hash
      }
    },
    true,
  )

  document.addEventListener("astro:before-preparation", (e) => {
    const ev = e as Event & { loader: () => Promise<void>; to?: URL }
    if (ev.to?.hash) targetHash = ev.to.hash
    navigating = true
    const load = ev.loader
    ev.loader = async () => {
      await Promise.all([leave(), load()])
    }
  })
  document.addEventListener("astro:before-swap", () => cleanup())
  document.addEventListener("astro:after-swap", () => {
    syncFlags()
    syncPreferences()
    document.getElementById("loader")?.remove()
  })
  document.addEventListener("astro:page-load", () => {
    if (!navigating) return void boot(setup)
    navigating = false
    const hash = targetHash || location.hash
    targetHash = ""
    enter({ transition: true, scrollTop: !hash }).then(() => {
      if (hash) {
        requestAnimationFrame(() => {
          const target = document.getElementById(decodeURIComponent(hash.slice(1)))
          if (target) scrollToTarget(target)
        })
      }
    })
  })
  initPreferences()
  boot(setup)
}
