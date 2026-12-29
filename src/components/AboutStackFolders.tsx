import { useEffect, useState } from "react"
import { IconFolder, type FolderIcon } from "@/components/ui/icon-folder"
import { t, type Locale } from "../i18n/utils"

const svgMark = (content: React.ReactNode, viewBox = "0 0 24 24", size = "56%") => (
  <svg viewBox={viewBox} width={size} height={size} aria-hidden="true">
    {content}
  </svg>
)

const frontendIcons: FolderIcon[] = [
  {
    label: "TypeScript",
    background: "linear-gradient(135deg,#3178c6,#1f5fa8)",
    node: svgMark(
      <text x="19" y="19" textAnchor="end" fontFamily="system-ui, sans-serif" fontSize="11.5" fontWeight="800" fill="#fff">
        TS
      </text>,
      "0 0 24 24",
      "66%",
    ),
  },
  {
    label: "React",
    background: "linear-gradient(135deg,#0f2230,#09141d)",
    node: (
      <svg viewBox="0 0 24 24" width="60%" height="60%" fill="none" stroke="#61dafb" strokeWidth="1.5" aria-hidden="true">
        <circle cx="12" cy="12" r="2.1" fill="#61dafb" stroke="none" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)" />
      </svg>
    ),
  },
  {
    label: "Next.js",
    background: "linear-gradient(135deg,#232329,#0a0a0d)",
    node: svgMark(
      <>
        <circle cx="12" cy="12" r="9.5" fill="none" stroke="#fff" strokeWidth="1.5" />
        <path d="M8.5 16.5V7.8l7.4 9.7M15.5 7.8v5.8" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </>,
      "0 0 24 24",
      "58%",
    ),
  },
  {
    label: "Astro",
    background: "linear-gradient(135deg,#2b1c47,#120d21)",
    node: svgMark(
      <>
        <path d="M12 4.2l5.2 13.6h-2.9l-.9-2.5H10.6l-.9 2.5H6.8L12 4.2zm-1.1 8.8h2.2L12 9.4l-1.1 3.6z" fill="#fff" />
        <path d="M9.6 18.6c.7 1.2 1.6 1.8 2.4 1.8s1.7-.6 2.4-1.8" stroke="#ff5d01" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      </>,
      "0 0 24 24",
      "60%",
    ),
  },
]

const backendIcons: FolderIcon[] = [
  {
    label: "Node.js",
    background: "linear-gradient(135deg,#339933,#1e6f1e)",
    node: svgMark(
      <path d="M12 2.5l8 4.6v9.8l-8 4.6-8-4.6V7.1l8-4.6z" fill="none" stroke="#fff" strokeWidth="1.75" />,
      "0 0 24 24",
      "58%",
    ),
  },
  {
    label: "NestJS",
    background: "linear-gradient(135deg,#e0234e,#9e1334)",
    node: svgMark(
      <path d="M5.5 14.2c0-4 3-7 7-7 2.8 0 5.3 1.5 6.3 3.9-1.8-1.4-4-1.7-5.8-.7-1.6.9-2.6 2.4-2.8 4.3-.2 2.1.9 3.9 2.7 4.8-4.2.5-7.4-1.9-7.4-5.3z" fill="#fff" />,
      "0 0 24 24",
      "62%",
    ),
  },
  {
    label: "Express",
    background: "linear-gradient(135deg,#2d2d34,#141418)",
    node: svgMark(
      <text x="12" y="16" textAnchor="middle" fontFamily="ui-monospace, monospace" fontSize="11" fontWeight="700" fill="#fff">
        ex
      </text>,
      "0 0 24 24",
      "66%",
    ),
  },
  {
    label: "Postman",
    background: "linear-gradient(135deg,#ff6c37,#d94c1a)",
    node: svgMark(
      <>
        <circle cx="12" cy="12" r="8.5" fill="none" stroke="#fff" strokeWidth="1.6" />
        <path d="M9 15l6.5-6.5M11.5 8.5h4v4" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </>,
      "0 0 24 24",
      "56%",
    ),
  },
]

const dataIcons: FolderIcon[] = [
  {
    label: "PostgreSQL",
    background: "linear-gradient(135deg,#336791,#1d4261)",
    node: svgMark(
      <path d="M12 4c-4.4 0-8 1.5-8 3.4v9.2C4 18.5 7.6 20 12 20s8-1.5 8-3.4V7.4C20 5.5 16.4 4 12 4zm0 2c3.7 0 6 1.1 6 1.4s-2.3 1.4-6 1.4-6-1.1-6-1.4S8.3 6 12 6zm6 10.6c0 .3-2.3 1.4-6 1.4s-6-1.1-6-1.4v-2.7c1.5.9 3.7 1.3 6 1.3s4.5-.4 6-1.3v2.7zm0-4.6c0 .3-2.3 1.4-6 1.4s-6-1.1-6-1.4V9.3c1.5.9 3.7 1.3 6 1.3s4.5-.4 6-1.3V12z" fill="#fff" />,
      "0 0 24 24",
      "56%",
    ),
  },
  {
    label: "MySQL",
    background: "linear-gradient(135deg,#00758f,#00546b)",
    node: svgMark(
      <text x="12" y="15.5" textAnchor="middle" fontFamily="system-ui, sans-serif" fontSize="8.5" fontWeight="800" fill="#fff">
        SQL
      </text>,
      "0 0 24 24",
      "72%",
    ),
  },
  {
    label: "TypeORM",
    background: "linear-gradient(135deg,#fe5f55,#c8382f)",
    node: svgMark(
      <text x="12" y="15.5" textAnchor="middle" fontFamily="ui-monospace, monospace" fontSize="7.4" fontWeight="800" fill="#fff">
        ORM
      </text>,
      "0 0 24 24",
      "76%",
    ),
  },
  {
    label: "Prisma",
    background: "linear-gradient(135deg,#1e293b,#0f172a)",
    node: svgMark(
      <path d="M12.6 3.3c-.4-.7-1.4-.6-1.7.1L5.4 16.5c-.2.5 0 1.2.5 1.5l5.4 2.8c.4.2.9.2 1.3 0l5.6-3.1c.6-.3.8-1 .5-1.6L12.6 3.3zm-.5 3.1l4.1 9.5-3.9 2.2-.2-11.7z" fill="#fff" />,
      "0 0 24 24",
      "58%",
    ),
  },
]

const systemsIcons: FolderIcon[] = [
  {
    label: "C",
    background: "linear-gradient(135deg,#5c6bc0,#3949ab)",
    node: svgMark(
      <text x="12" y="16.5" textAnchor="middle" fontFamily="system-ui, sans-serif" fontSize="14" fontWeight="800" fill="#fff">
        C
      </text>,
      "0 0 24 24",
      "62%",
    ),
  },
  {
    label: "Linux",
    background: "linear-gradient(135deg,#2b2c32,#141418)",
    node: svgMark(
      <text x="12" y="15.5" textAnchor="middle" fontFamily="ui-monospace, monospace" fontSize="8.5" fontWeight="700" fill="#facc15">
        $_
      </text>,
      "0 0 24 24",
      "68%",
    ),
  },
  {
    label: "Git",
    background: "linear-gradient(135deg,#f05032,#c9371e)",
    node: svgMark(
      <path d="M23.546 10.93L13.067.452c-.604-.603-1.582-.603-2.188 0L8.708 2.627l2.76 2.76c.645-.215 1.379-.07 1.889.441.516.515.658 1.258.438 1.9l2.658 2.66c.645-.223 1.387-.078 1.9.435.721.72.721 1.884 0 2.604-.719.719-1.881.719-2.6 0-.539-.541-.674-1.337-.404-1.996L12.86 8.955v6.525c.176.086.342.203.488.348.713.721.713 1.883 0 2.6-.719.721-1.889.721-2.609 0-.719-.719-.719-1.879 0-2.598.182-.18.387-.316.605-.406V8.835c-.217-.091-.424-.222-.6-.401-.545-.545-.676-1.342-.396-2.009L7.636 3.7.45 10.881c-.6.605-.6 1.584 0 2.189l10.48 10.477c.604.604 1.582.604 2.186 0l10.43-10.43c.605-.603.605-1.582 0-2.187" fill="#fff" />,
      "0 0 24 24",
      "54%",
    ),
  },
  {
    label: "Figma",
    background: "linear-gradient(135deg,#2c2c2c,#141414)",
    node: (
      <svg viewBox="0 0 200 300" width="34%" height="51%" aria-hidden="true">
        <path fill="#0acf83" d="M50 300c27.6 0 50-22.4 50-50v-50H50c-27.6 0-50 22.4-50 50s22.4 50 50 50z" />
        <path fill="#a259ff" d="M0 150c0-27.6 22.4-50 50-50h50v100H50c-27.6 0-50-22.4-50-50z" />
        <path fill="#f24e1e" d="M0 50C0 22.4 22.4 0 50 0h50v100H50C22.4 100 0 77.6 0 50z" />
        <path fill="#ff7262" d="M100 0h50c27.6 0 50 22.4 50 50s-22.4 50-50 50h-50V0z" />
        <path fill="#1abcfe" d="M200 150c0 27.6-22.4 50-50 50s-50-22.4-50-50 22.4-50 50-50 50 22.4 50 50z" />
      </svg>
    ),
  },
]

const folders = [
  {
    title: "Frontend",
    tags: ["TypeScript", "React", "Next.js", "Astro", "Tailwind CSS", "Vite"],
    icons: frontendIcons,
  },
  {
    title: "Backend & API",
    tags: ["Node.js", "NestJS", "Express", "Postman", "REST"],
    icons: backendIcons,
  },
  {
    title: "Data & ORM",
    tags: ["PostgreSQL", "MySQL", "TypeORM", "Prisma"],
    icons: dataIcons,
  },
  {
    title: "Systems & Tooling",
    tags: ["C", "Linux", "Git", "Figma", "Networking"],
    icons: systemsIcons,
  },
]

export default function AboutStackFolders({ locale }: { locale: Locale }) {
  const [theme, setTheme] = useState<"light" | "dark">("light")

  useEffect(() => {
    const root = document.documentElement
    const syncTheme = () => setTheme(root.dataset.theme === "dark" ? "dark" : "light")
    syncTheme()
    const observer = new MutationObserver(syncTheme)
    observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] })
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <style>{`
        .stack-folders-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: clamp(2rem, 1.5rem + 2.5vw, 3.25rem);
          margin-top: 2.5rem;
          max-width: 1040px;
        }
        @media (max-width: 820px) {
          .stack-folders-grid {
            grid-template-columns: minmax(0, 1fr);
          }
        }
      `}</style>
      <div className="stack-folders-grid">
        {folders.map((folder) => (
          <IconFolder
            key={folder.title}
            theme={theme}
            title={t(locale, folder.title)}
            tags={folder.tags}
            icons={folder.icons}
            spread={64}
            showPill
          />
        ))}
      </div>
    </>
  )
}
