// @ts-check
import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "astro/config"
import react from "@astrojs/react"
import sitemap from "@astrojs/sitemap"

// Absolute origin used for canonical, og:url, og:image and the sitemap.
// Social crawlers (Facebook, LinkedIn, WhatsApp, X) follow these absolute URLs,
// so they must point to a domain that is actually deployed.
// Priority: SITE_URL (set manually) → Vercel production domain → local dev.
const siteUrl =
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:4321")

export default defineConfig({
  site: siteUrl,
  i18n: {
    locales: ["pt", "en"],
    defaultLocale: "pt",
    routing: {
      prefixDefaultLocale: true,
      redirectToDefaultLocale: false,
    },
  },
  integrations: [react(), sitemap({ filter: (page) => !/\/404\/?$/.test(page) })],
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  build: { inlineStylesheets: "auto" },
  vite: {
    plugins: [tailwindcss()],
  },
})
