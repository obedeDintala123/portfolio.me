// Pure SSR-safe deterministic Rough.js SVG path generator.
// Emits authentic hand-drawn Excalidraw strokes at build time with zero client JS cost.
import rough from "roughjs/bundled/rough.esm.js"
import type { Options, PathInfo } from "roughjs/bin/core"
import type { ArchNodeTone } from "../data/site"

const gen = rough.generator()

export type SketchTonePalette = {
  fill: string
  stroke: string
  text: string
  accent: string
}

export const nodePalettes: Record<ArchNodeTone, SketchTonePalette> = {
  blue: { fill: "#e0edff", stroke: "#1d4ed8", text: "#142952", accent: "#2563eb" },
  violet: { fill: "#ebe9ff", stroke: "#5b56d6", text: "#231e6e", accent: "#5b56d6" },
  green: { fill: "#d3f9d8", stroke: "#166534", text: "#0f3820", accent: "#15803d" },
  yellow: { fill: "#fff3bf", stroke: "#854d0e", text: "#422006", accent: "#a16207" },
  coral: { fill: "#ffe3e3", stroke: "#a61e1e", text: "#4c0f0f", accent: "#c92a2a" },
}

export type PathOp = {
  d: string
  stroke?: string
  fill?: string
  strokeWidth?: number
  strokeLinecap?: "round" | "butt" | "square"
}

function drawableToPaths(drawable: ReturnType<typeof gen.rectangle>): PathOp[] {
  const ops = gen.toPaths(drawable)
  return ops.map((op: PathInfo) => ({
    d: op.d,
    stroke: op.stroke !== "none" ? op.stroke : undefined,
    fill: op.fill !== "none" ? op.fill : undefined,
    strokeWidth: op.strokeWidth,
    strokeLinecap: "round",
  }))
}

export function sketchRect(
  x: number,
  y: number,
  w: number,
  h: number,
  opts: Partial<Options> = {},
): PathOp[] {
  const d = gen.rectangle(x, y, w, h, {
    roughness: 1.35,
    bowing: 1.15,
    strokeWidth: 1.75,
    fillStyle: "solid",
    ...opts,
  })
  return drawableToPaths(d)
}

export function sketchLine(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  opts: Partial<Options> = {},
): PathOp[] {
  const d = gen.line(x1, y1, x2, y2, {
    roughness: 1.25,
    bowing: 1.0,
    strokeWidth: 1.6,
    ...opts,
  })
  return drawableToPaths(d)
}

export function sketchArrow(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  opts: Partial<Options> = {},
): { paths: PathOp[]; headPath: string } {
  const paths = sketchLine(x1, y1, x2, y2, opts)
  const angle = Math.atan2(y2 - y1, x2 - x1)
  const size = 9
  const a1 = angle - Math.PI / 6.2
  const a2 = angle + Math.PI / 6.2
  const p1x = (x2 - size * Math.cos(a1)).toFixed(1)
  const p1y = (y2 - size * Math.sin(a1)).toFixed(1)
  const p2x = (x2 - size * Math.cos(a2)).toFixed(1)
  const p2y = (y2 - size * Math.sin(a2)).toFixed(1)
  return {
    paths,
    headPath: `M ${p1x} ${p1y} L ${x2.toFixed(1)} ${y2.toFixed(1)} L ${p2x} ${p2y}`,
  }
}

export function sketchUnderline(
  width = 220,
  height = 14,
  seed = 7,
  stroke = "#5b56d6",
): PathOp[] {
  const d = gen.curve(
    [
      [2, height * 0.58],
      [width * 0.28, height * 0.34],
      [width * 0.58, height * 0.68],
      [width - 2, height * 0.44],
    ],
    {
      roughness: 1.1,
      stroke,
      strokeWidth: 2.6,
      seed,
    },
  )
  return drawableToPaths(d)
}
