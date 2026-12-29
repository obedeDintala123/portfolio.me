import { ui, type Locale } from "./ui"

export type { Locale } from "./ui"

export function t(locale: Locale, key: string, values: Record<string, string | number> = {}): string {
  const template = ui[locale][key] ?? key
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.hasOwn(values, name) ? String(values[name]) : match,
  )
}

export function translatePage(locale: Locale, root: ParentNode = document.body): void {
  if (locale === "en") return

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement
      if (!parent || parent.closest("script,style,pre,code,svg,[data-no-translate]")) {
        return NodeFilter.FILTER_REJECT
      }
      return NodeFilter.FILTER_ACCEPT
    },
  })

  const textNodes: Text[] = []
  while (walker.nextNode()) textNodes.push(walker.currentNode as Text)
  for (const node of textNodes) {
    const original = node.data
    const translated = t(locale, original.trim())
    if (translated === original.trim()) continue
    const leading = original.match(/^\s*/)?.[0] ?? ""
    const trailing = original.match(/\s*$/)?.[0] ?? ""
    node.data = `${leading}${translated}${trailing}`
  }

  const attributeElements = [
    ...(root instanceof HTMLElement ? [root] : []),
    ...root.querySelectorAll<HTMLElement>("[placeholder], [aria-label], [title], img[alt]"),
  ]
  attributeElements.forEach((element) => {
    for (const attribute of ["placeholder", "aria-label", "title", "alt"]) {
      const value = element.getAttribute(attribute)
      if (!value) continue
      const translated = t(locale, value)
      if (translated !== value) element.setAttribute(attribute, translated)
    }
  })
}

export function localePath(locale: Locale, path = "/"): string {
  const separatorIndex = path.search(/[?#]/)
  const pathname = separatorIndex === -1 ? path : path.slice(0, separatorIndex)
  const suffix = separatorIndex === -1 ? "" : path.slice(separatorIndex)
  const normalizedPath = pathname.replace(/^\/+|\/+$/g, "")
  const trailingSlash = !normalizedPath || pathname.endsWith("/")
  const localizedPath = normalizedPath
    ? `/${locale}/${normalizedPath}${trailingSlash ? "/" : ""}`
    : `/${locale}/`

  return `${localizedPath}${suffix}`
}
