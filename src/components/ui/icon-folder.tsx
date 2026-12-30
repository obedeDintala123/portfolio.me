"use client";

import * as React from "react";

/* ------------------------------------------------------------------ */
/*  Icon Folder — a glass folder with app icons fanned out of it.       */
/*  Pops in when it scrolls into view; hover / tap / Enter spreads the  */
/*  icons wider. The folder tab shape is drawn to the real card width. */
/* ------------------------------------------------------------------ */

export type FolderIcon = {
  /** Image URL of an app icon (square works best). */
  src?: string;
  /** Or any custom node (SVG, emoji, component). */
  node?: React.ReactNode;
  /** Tile background behind `node`. */
  background?: string;
  label?: string;
};

export type IconFolderProps = {
  title?: string;
  tags?: string[];
  icons?: FolderIcon[];
  theme?: "dark" | "light";
  /** Start spread open (no hover needed). */
  defaultOpen?: boolean;
  /** Horizontal distance between fanned icons, px. */
  spread?: number;
  /** Small icon pill in the corner of the folder. */
  showPill?: boolean;
  /** Context label shown by the site cursor while hovering this folder. */
  cursorLabel?: string;
  className?: string;
};

const brand = (d: string, fill = "#fff") => (
  <svg viewBox="0 0 24 24" width="52%" height="52%" fill={fill} aria-hidden="true">
    <path d={d} />
  </svg>
);

export const DEFAULT_ICONS: FolderIcon[] = [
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
  {
    label: "React",
    background: "linear-gradient(135deg,#102330,#091620)",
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
    label: "TypeScript",
    background: "linear-gradient(135deg,#3178c6,#235a97)",
    node: (
      <svg viewBox="0 0 24 24" width="62%" height="62%" aria-hidden="true">
        <text x="19" y="19" textAnchor="end" fontFamily="system-ui, sans-serif" fontSize="11.5" fontWeight="800" fill="#fff">
          TS
        </text>
      </svg>
    ),
  },
  {
    label: "Git",
    background: "linear-gradient(135deg,#f05032,#d13a20)",
    node: brand("M23.546 10.93L13.067.452c-.604-.603-1.582-.603-2.188 0L8.708 2.627l2.76 2.76c.645-.215 1.379-.07 1.889.441.516.515.658 1.258.438 1.9l2.658 2.66c.645-.223 1.387-.078 1.9.435.721.72.721 1.884 0 2.604-.719.719-1.881.719-2.6 0-.539-.541-.674-1.337-.404-1.996L12.86 8.955v6.525c.176.086.342.203.488.348.713.721.713 1.883 0 2.6-.719.721-1.889.721-2.609 0-.719-.719-.719-1.879 0-2.598.182-.18.387-.316.605-.406V8.835c-.217-.091-.424-.222-.6-.401-.545-.545-.676-1.342-.396-2.009L7.636 3.7.45 10.881c-.6.605-.6 1.584 0 2.189l10.48 10.477c.604.604 1.582.604 2.186 0l10.43-10.43c.605-.603.605-1.582 0-2.187"),
  },
];

const DEFAULTS = {
  title: "Frontend",
  tags: ["TypeScript", "React", "Next.js", "Astro"],
  icons: DEFAULT_ICONS,
};

const THEMES = {
  dark: {
    ink: "#ffffff",
    chipBg: "rgba(36,36,36,.72)",
    chipBorder: "#2d2d38",
    chipInk: "#a8a8b8",
    back: "linear-gradient(180deg,rgba(255,255,255,.045),rgba(255,255,255,.012) 60%)",
    backEdge: "rgba(255,255,255,.1)",
    front: "linear-gradient(160deg,rgba(255,255,255,.09),rgba(255,255,255,.015) 55%),rgba(18,18,22,.82)",
    frontEdge: ["rgba(255,255,255,.36)", "rgba(255,255,255,.1)", "rgba(255,255,255,0)"],
    glow: "rgba(91,86,214,.22)",
    pillBg: "rgba(18,18,22,.72)",
    pillBorder: "rgba(255,255,255,.12)",
    tileRing: "rgba(255,255,255,.14)",
    tileShadow: "rgba(0,0,0,.55)",
    focus: "rgba(169,166,255,.65)",
  },
  light: {
    ink: "#1b1b1f",
    chipBg: "rgba(255,255,255,.84)",
    chipBorder: "#d5d5e2",
    chipInk: "#525260",
    back: "linear-gradient(180deg,rgba(91,86,214,.08),rgba(27,27,31,.03) 65%)",
    backEdge: "rgba(27,27,31,.13)",
    front: "linear-gradient(160deg,rgba(255,255,255,.94),rgba(251,251,253,.72) 58%),rgba(244,244,250,.78)",
    frontEdge: ["rgba(255,255,255,1)", "rgba(91,86,214,.22)", "rgba(27,27,31,.12)"],
    glow: "rgba(91,86,214,.16)",
    pillBg: "rgba(255,255,255,.88)",
    pillBorder: "rgba(27,27,31,.1)",
    tileRing: "rgba(27,27,31,.1)",
    tileShadow: "rgba(27,27,31,.18)",
    focus: "#5b56d6",
  },
} as const;

const FOLDER_CSS = `
.xf {
  position: relative;
  isolation: isolate;
  height: 286px;
  width: 100%;
  max-width: 460px;
  margin-inline: auto;
  cursor: pointer;
  user-select: none;
  -webkit-user-select: none;
  outline: none;
  -webkit-tap-highlight-color: transparent;
  font-family: var(--f-body, system-ui, sans-serif);
}
.xf:focus-visible {
  border-radius: 24px;
  outline: 2px solid var(--c-accent, #5b56d6);
  outline-offset: 4px;
}
.xf__glow {
  pointer-events: none;
  position: absolute;
  left: 8%;
  right: 8%;
  top: 40px;
  z-index: -1;
  height: 200px;
  border-radius: 999px;
  opacity: 0.85;
  filter: blur(18px);
}
.xf__back {
  position: absolute;
  inset: 14px 0 0 0;
}
.xf__svg {
  pointer-events: none;
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.xf__fan {
  pointer-events: none;
  position: absolute;
  inset: 0;
}
.xf__slot {
  position: absolute;
  left: 50%;
  top: 42px;
  margin-left: -46px;
  width: 92px;
  height: 92px;
  border-radius: 22px;
  backface-visibility: hidden;
}
.xf__tile-wrap {
  pointer-events: auto;
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: inherit;
}
.xf__tile {
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-radius: inherit;
}
.xf__tile img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.xf__tooltip {
  pointer-events: none;
  position: absolute;
  bottom: calc(100% + 10px);
  left: 50%;
  white-space: nowrap;
  border-radius: 999px;
  border: 1px solid;
  padding: 0.25rem 0.65rem;
  font-family: var(--f-mono, monospace);
  font-size: 0.72rem;
  font-weight: 500;
  line-height: 1.25;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}
.xf__front {
  position: absolute;
  inset: auto 0 0 0;
  height: 184px;
  overflow: hidden;
  backdrop-filter: blur(18px) saturate(1.45);
  -webkit-backdrop-filter: blur(18px) saturate(1.45);
}
.xf__title {
  margin: 0;
  padding: 36px 20px 0 20px;
  font-family: var(--f-sketch, var(--f-body, sans-serif));
  font-size: 1.45rem;
  font-weight: 500;
  line-height: 1.2;
  letter-spacing: -0.02em;
}
.xf__tags {
  margin: 12px 20px 0 20px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding-right: 112px;
}
.xf__chip {
  height: 24px;
  white-space: nowrap;
  border-radius: 999px;
  border: 1px solid;
  padding: 0 10px;
  display: inline-flex;
  align-items: center;
  font-family: var(--f-mono, monospace);
  font-size: 0.69rem;
  line-height: 1;
  transition: border-color 0.25s ease, color 0.25s ease;
}
.xf__pill {
  position: absolute;
  right: 14px;
  bottom: 14px;
  display: flex;
  align-items: center;
  height: 34px;
  gap: 5px;
  border-radius: 999px;
  border: 1px solid;
  padding: 0 6px;
}
.xf__pill-item {
  display: block;
  width: 22px;
  height: 22px;
  overflow: hidden;
  border-radius: 7px;
}
.xf__pill-inner {
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
}
.xf__pill-inner svg {
  width: 62%;
  height: 62%;
}
.xf__pill-inner img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
@media (max-width: 480px) {
  .xf__tags {
    padding-right: 0;
  }
  .xf__pill {
    display: none;
  }
  .xf__slot {
    width: 82px;
    height: 82px;
    margin-left: -41px;
    border-radius: 20px;
  }
}
`;

const pathL = (w: number, h: number, r: number, d: number, tw: number, s: number) =>
  `M0 ${r}A${r} ${r} 0 0 1 ${r} 0L${tw} 0C${tw + s * 0.55} 0 ${tw + s * 0.45} ${d} ${tw + s} ${d}L${w - r} ${d}A${r} ${r} 0 0 1 ${w} ${d + r}L${w} ${h - r}A${r} ${r} 0 0 1 ${w - r} ${h}L${r} ${h}A${r} ${r} 0 0 1 0 ${h - r}Z`;
const pathR = (w: number, h: number, r: number, d: number, tw: number, s: number) => {
  const x = w - tw;
  return `M0 ${d + r}A${r} ${r} 0 0 1 ${r} ${d}L${x - s} ${d}C${x - s * 0.45} ${d} ${x - s * 0.55} 0 ${x} 0L${w - r} 0A${r} ${r} 0 0 1 ${w} ${r}L${w} ${h - r}A${r} ${r} 0 0 1 ${w - r} ${h}L${r} ${h}A${r} ${r} 0 0 1 0 ${h - r}Z`;
};

function useShape(ref: React.RefObject<HTMLDivElement | null>, make: (w: number, h: number) => string) {
  const [d, setD] = React.useState("");
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      if (el.offsetWidth > 0 && el.offsetHeight > 0) {
        setD(make(el.offsetWidth, el.offsetHeight));
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return d;
}

function Tile({ icon, ring, shadow }: { icon: FolderIcon; ring: string; shadow: string }) {
  return (
    <div
      className="xf__tile"
      style={{
        background: icon.src ? undefined : icon.background ?? "#2a2a2a",
        boxShadow: `0 18px 36px ${shadow}, 0 0 0 1px ${ring}`,
      }}
    >
      {icon.src ? <img src={icon.src} alt="" draggable={false} /> : icon.node}
    </div>
  );
}

export function IconFolder(props: IconFolderProps) {
  const { title, tags, icons } = { ...DEFAULTS, ...props };
  const { theme = "light", defaultOpen = false, spread = 66, showPill = true, cursorLabel, className = "" } = props;
  const t = THEMES[theme];
  const gid = React.useId().replace(/:/g, "");

  const rootRef = React.useRef<HTMLDivElement>(null);
  const frontRef = React.useRef<HTMLDivElement>(null);
  const backRef = React.useRef<HTMLDivElement>(null);
  const [shown, setShown] = React.useState(false);
  const [open, setOpen] = React.useState(defaultOpen);
  const [hover, setHover] = React.useState(false);
  const [hi, setHi] = React.useState<number | null>(null);
  const [reduced, setReduced] = React.useState(false);

  React.useEffect(() => setOpen(defaultOpen), [defaultOpen]);
  React.useEffect(() => setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches), []);
  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setShown(true), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const frontD = useShape(frontRef, (w, h) => pathL(w, h, 22, 22, Math.round(w * 0.42), 42));
  const backD = useShape(backRef, (w, h) => pathR(w, h, 22, 22, Math.round(w * 0.38), 42));

  const n = icons.length;
  const rs = n > 1 ? 24 / (n - 1) : 0;
  const wide = open || hover;
  const lift = wide;
  const ease = "cubic-bezier(.2,.8,.2,1)";
  const toggle = () => setOpen((o) => !o);

  return (
    <div
      ref={rootRef}
      role="button"
      tabIndex={0}
      aria-expanded={open}
      aria-label={`${title}: ${tags.join(", ")}`}
      onClick={toggle}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        }
      }}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={() => {
        setHover(false);
        setHi(null);
      }}
      className={`xf ${className}`}
      data-cursor={cursorLabel}
      style={{
        color: t.ink,
        zIndex: lift ? 3 : undefined,
        opacity: shown || reduced ? 1 : 0,
        transform: shown || reduced ? (lift ? "translateY(-6px) scale(1.015)" : "none") : "translateY(30px) scale(.94)",
        transition: reduced ? "none" : `transform .85s ${ease}, opacity .55s ease`,
      }}
    >
      <style>{FOLDER_CSS}</style>

      <div
        className="xf__glow"
        style={{ background: `radial-gradient(closest-side, ${t.glow}, transparent)` }}
      />

      <div
        ref={backRef}
        className="xf__back"
        style={{ background: t.back, clipPath: backD ? `path('${backD}')` : undefined }}
      >
        <svg className="xf__svg" aria-hidden="true">
          <path d={backD} fill="none" stroke={t.backEdge} strokeWidth="1.75" />
        </svg>
      </div>

      <div className="xf__fan" aria-hidden="true">
        {icons.map((icon, i) => {
          const k = i - (n - 1) / 2;
          const gap = wide ? spread * 1.15 : spread;
          const y = k * k * 8.5 - (wide ? 6 : 0);
          const rot = k * rs * (wide ? 1.2 : 1);
          return (
            <div
              key={i}
              className="xf__slot"
              style={{
                zIndex: hi === i ? 5 : undefined,
                opacity: shown || reduced ? 1 : 0,
                transform:
                  shown || reduced
                    ? `translate3d(${k * gap}px, ${y}px, 0) rotate(${rot}deg)`
                    : `translate3d(${k * spread * 0.55}px, 76px, 0)`,
                transition: reduced ? "none" : `transform ${wide ? 0.55 : 0.85}s ${ease}, opacity .45s`,
                transitionDelay: reduced ? "0s" : wide ? `${i * 0.035}s` : `${0.2 + i * 0.07}s`,
              }}
            >
              <div
                className="xf__tile-wrap"
                onPointerEnter={(e) => e.pointerType === "mouse" && setHi(i)}
                onPointerLeave={() => setHi((h) => (h === i ? null : h))}
                style={{
                  transform:
                    hi === i
                      ? `translateY(-24px) rotate(${-rot}deg) scale(1.12)`
                      : hi !== null
                        ? "scale(.95)"
                        : "none",
                  filter: hi !== null && hi !== i ? "saturate(.75) brightness(.9)" : "none",
                  transition: reduced ? "none" : `transform .42s ${ease}, filter .28s ease`,
                }}
              >
                <Tile icon={icon} ring={t.tileRing} shadow={t.tileShadow} />
                {icon.label && (
                  <span
                    className="xf__tooltip"
                    style={{
                      background: t.pillBg,
                      borderColor: t.pillBorder,
                      color: t.ink,
                      opacity: hi === i ? 1 : 0,
                      transform: `translateX(-50%) translateY(${hi === i ? 0 : 6}px)`,
                      transition: reduced ? "none" : `opacity .22s ease, transform .32s ${ease}`,
                    }}
                  >
                    {icon.label}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div
        ref={frontRef}
        className="xf__front"
        style={{
          background: t.front,
          clipPath: frontD ? `path('${frontD}')` : undefined,
          transform: lift ? "translateY(5px)" : "none",
          transition: reduced ? "none" : `transform .55s ${ease}`,
        }}
      >
        <svg className="xf__svg" aria-hidden="true">
          <defs>
            <linearGradient id={`edge-${gid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={t.frontEdge[0]} />
              <stop offset=".35" stopColor={t.frontEdge[1]} />
              <stop offset="1" stopColor={t.frontEdge[2]} />
            </linearGradient>
          </defs>
          <path d={frontD} fill="none" stroke={`url(#edge-${gid})`} strokeWidth="2" />
        </svg>

        <h3 className="xf__title">{title}</h3>
        <div className="xf__tags">
          {tags.map((tag) => (
            <span
              key={tag}
              className="xf__chip"
              style={{
                background: t.chipBg,
                borderColor: hi !== null && icons[hi]?.label === tag ? t.focus : t.chipBorder,
                color: hi !== null && icons[hi]?.label === tag ? t.ink : t.chipInk,
              }}
            >
              {tag}
            </span>
          ))}
        </div>

        {showPill && (
          <span
            className="xf__pill"
            style={{ background: t.pillBg, borderColor: t.pillBorder }}
            aria-hidden="true"
          >
            {icons.map((icon, i) => (
              <span key={i} className="xf__pill-item">
                <span
                  className="xf__pill-inner"
                  style={{ background: icon.src ? undefined : icon.background }}
                >
                  {icon.src ? <img src={icon.src} alt="" /> : icon.node}
                </span>
              </span>
            ))}
          </span>
        )}
      </div>
    </div>
  );
}

export default IconFolder;
