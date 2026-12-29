import { playEnter, playLeave } from "./transition"
import { translatePage, type Locale } from "../i18n/utils"

type Theme = "light" | "dark"

const THEME_KEY = "obede-portfolio-theme"
let switchingTheme = false
let translationObserver: MutationObserver | null = null

function storedTheme(): Theme {
  try {
    return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light"
  } catch {
    return "light"
  }
}

function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.querySelectorAll<HTMLElement>("[data-theme-toggle]").forEach((button) => {
    const icon = button.querySelector<HTMLElement>("[data-theme-icon]")
    const glyph = theme === "dark" ? "☼" : "☾"
    if (icon && icon.textContent !== glyph) icon.textContent = glyph

    const isEnglish = document.documentElement.lang === "en"
    const label = isEnglish
      ? theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
      : theme === "dark" ? "Mudar para tema claro" : "Mudar para tema escuro"
    if (button.getAttribute("aria-label") !== label) button.setAttribute("aria-label", label)
    const pressed = String(theme === "dark")
    if (button.getAttribute("aria-pressed") !== pressed) button.setAttribute("aria-pressed", pressed)
  })

  const color = theme === "dark" ? "#121216" : "#fbfbfd"
  const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  if (themeColor && themeColor.content !== color) themeColor.content = color
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    // Storage can be unavailable in restricted browser contexts.
  }
}

function waitForCurtain(animationPromise: Promise<unknown>): Promise<void> {
  return animationPromise.then((result) => {
    const animation = result as {
      eventCallback?: (event: "onComplete", callback: () => void) => unknown
      progress?: () => number
    } | null
    if (!animation?.eventCallback || animation.progress?.() === 1) return
    return new Promise<void>((resolve) => animation.eventCallback?.("onComplete", resolve))
  })
}

async function switchTheme() {
  if (switchingTheme) return
  switchingTheme = true
  const nextTheme: Theme = storedTheme() === "light" ? "dark" : "light"
  const curtain = document.getElementById("curtain")
  const label = curtain?.querySelector<HTMLElement>("[data-curtain-route]")
  const status = curtain?.querySelector<HTMLElement>("[data-curtain-status]")
  if (label) label.textContent = `SET /theme/${nextTheme}`
  if (status) status.textContent = "APPLYING THEME..."

  try {
    await waitForCurtain(playLeave())
    setTheme(nextTheme)
    await waitForCurtain(playEnter())
  } finally {
    switchingTheme = false
  }
}

export function initPreferences() {
  setTheme(storedTheme())
  syncPreferences()
  document.addEventListener("click", (event) => {
    const target = (event.target as HTMLElement).closest<HTMLElement>("[data-theme-toggle]")
    if (!target) return
    event.preventDefault()
    void switchTheme()
  })
}

function observeTranslations() {
  translationObserver?.disconnect()
  translationObserver = new MutationObserver((records) => {
    const locale: Locale = document.documentElement.dataset.locale === "en" ? "en" : "pt"
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node instanceof Element) translatePage(locale, node)
        else if (node.parentElement) translatePage(locale, node.parentElement)
      }
    }
  })
  translationObserver.observe(document.body, { subtree: true, childList: true })
}

export function syncPreferences() {
  setTheme(storedTheme())
  const locale: Locale = document.documentElement.dataset.locale === "en" ? "en" : "pt"
  translatePage(locale)
  observeTranslations()
}
