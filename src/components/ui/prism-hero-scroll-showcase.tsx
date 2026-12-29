"use client"

/**
 * PrismHeroScrollShowcase (Excalidraw / Obede Dintala edition)
 * Scroll-driven sequence on a single WebGL canvas:
 *   1. Refractive 3D prism floating over giant "WORKS" typography
 *   2. Curved 3D project carousel featuring real screenshots
 *   3. Inverted dark-blueprint statement wipe with chromatic accent
 *   4. Smooth hand-off into the full public repository directory
 */

import { useEffect, useMemo, useRef, useState } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { Environment, Lightformer, useTexture } from "@react-three/drei"
import * as THREE from "three"
import { t, type Locale } from "../../i18n/utils"

export interface PrismProject {
  title: string
  subtitle: string
  date: string
  tag: string
  image: string
  color: string
  href: string
}

export interface PrismHeroScrollShowcaseProps {
  heroWord?: string
  statementTitle?: string
  statementSub?: string
  accent?: string
  locale: Locale
  projects: PrismProject[]
  scrollLength?: number
}

const clamp01 = (n: number) => Math.max(0, Math.min(1, n))
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / Math.max(0.0001, b - a))
  return t * t * (3 - 2 * t)
}

function PrismMesh({
  progressRef,
  pointerRef,
  accent,
  ambientMotion,
}: {
  progressRef: React.RefObject<number>
  pointerRef: React.RefObject<{ x: number; y: number }>
  accent: string
  ambientMotion: boolean
}) {
  const groupRef = useRef<THREE.Group>(null)
  const wireRef = useRef<THREE.LineSegments>(null)
  const invalidate = useThree((state) => state.invalidate)

  const geo = useMemo(() => new THREE.OctahedronGeometry(1.55, 0), [])
  const edges = useMemo(() => new THREE.EdgesGeometry(geo), [geo])

  useEffect(() => {
    return () => {
      geo.dispose()
      edges.dispose()
    }
  }, [geo, edges])

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05)
    const p = progressRef.current
    const g = groupRef.current
    if (!g) return

    const fadeOut = 1 - smoothstep(0.16, 0.28, p)
    const scaleIn = 0.92 + smoothstep(0, 0.2, p) * 0.4
    const s = Math.max(0.001, scaleIn * (0.25 + fadeOut * 0.75))

    g.scale.setScalar(s)
    g.visible = p < 0.29
    g.rotation.y += dt * 0.35 + (pointerRef.current.x * 0.5 - g.rotation.y * 0.001) * dt
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, 0.35 + pointerRef.current.y * 0.35 + p * 1.4, 0.08)
    g.position.y = Math.sin(state.clock.elapsedTime * 0.9) * 0.08 + p * 0.9
    g.position.z = -0.6 - smoothstep(0.14, 0.3, p) * 5.0

    if (wireRef.current) {
      const mat = wireRef.current.material as THREE.LineBasicMaterial
      mat.opacity = 0.65 * fadeOut
    }
    if (ambientMotion && p < 0.29) invalidate()
  })

  return (
    <group ref={groupRef} renderOrder={-2}>
      <mesh geometry={geo} renderOrder={-2}>
        <meshPhysicalMaterial
          color="#ebe9ff"
          roughness={0.08}
          metalness={0.08}
          transmission={0.72}
          thickness={1.6}
          ior={1.48}
          clearcoat={1}
          clearcoatRoughness={0.05}
          attenuationColor={accent}
          attenuationDistance={2.8}
          transparent
          opacity={0.88}
          depthWrite={false}
        />
      </mesh>
      <lineSegments ref={wireRef} geometry={edges} renderOrder={-1}>
        <lineBasicMaterial color={accent} transparent opacity={0.65} depthWrite={false} />
      </lineSegments>
    </group>
  )
}

function CurvedScreen({
  item,
  index,
  total,
  progressRef,
}: {
  item: PrismProject
  index: number
  total: number
  progressRef: React.RefObject<number>
}) {
  const texture = useTexture(item.image)
  const meshRef = useRef<THREE.Mesh>(null)
  const borderRef = useRef<THREE.LineSegments>(null)

  // Build gently curved screen plane
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(3.2, 2.0, 24, 1)
    const pos = g.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      pos.setZ(i, -(x * x) * 0.095)
    }
    g.computeVertexNormals()
    return g
  }, [])

  const edges = useMemo(() => new THREE.EdgesGeometry(geo, 12), [geo])

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace
    texture.needsUpdate = true
  }, [texture])

  useEffect(() => {
    return () => {
      geo.dispose()
      edges.dispose()
    }
  }, [geo, edges])

  useFrame(() => {
    const p = progressRef.current
    const mesh = meshRef.current
    const border = borderRef.current
    if (!mesh) return

    const enter = smoothstep(0.18, 0.34, p)
    const exit = 1 - smoothstep(0.64, 0.8, p)
    const vis = enter * exit

    // Orbit angle advances through all projects across [0.22 -> 0.66]
    const carouselT = clamp01((p - 0.22) / 0.44)
    const baseAngle = (index / total) * Math.PI * 2
    const angle = baseAngle - carouselT * Math.PI * 2 * 0.92
    const radius = 3.85

    const cosA = Math.cos(angle)
    const sinA = Math.sin(angle)

    mesh.position.x = sinA * radius
    mesh.position.z = cosA * radius - 3.6
    mesh.position.y = Math.sin(angle * 2) * 0.12 + 0.18
    // Keep screens angled subtly inward rather than flipping backwards
    mesh.rotation.y = sinA * 0.52

    // Strict front-arc visibility: both image AND border hide together when behind the center plane
    const facing = clamp01((cosA + 0.15) / 0.55)
    const alpha = vis * smoothstep(0, 1, facing)
    const show = alpha > 0.03

    mesh.visible = show
    if (border) border.visible = show

    const scale = (0.76 + clamp01((cosA + 1) / 2) * 0.28) * (0.88 + vis * 0.12)
    mesh.scale.setScalar(scale)

    const mat = mesh.material as THREE.MeshBasicMaterial
    mat.opacity = alpha

    if (border) {
      const lmat = border.material as THREE.LineBasicMaterial
      lmat.opacity = alpha * 0.9
    }
  })

  return (
    <mesh ref={meshRef} geometry={geo} renderOrder={3}>
      <meshBasicMaterial map={texture} transparent opacity={0} side={THREE.DoubleSide} />
      <lineSegments ref={borderRef} geometry={edges} renderOrder={4}>
        <lineBasicMaterial color={item.color} transparent opacity={0} />
      </lineSegments>
    </mesh>
  )
}

function PrismScene({
  projects,
  progressRef,
  pointerRef,
  accent,
  ambientMotion,
}: {
  projects: PrismProject[]
  progressRef: React.RefObject<number>
  pointerRef: React.RefObject<{ x: number; y: number }>
  accent: string
  ambientMotion: boolean
}) {
  return (
    <>
      <ambientLight intensity={0.75} />
      <directionalLight position={[4, 6, 5]} intensity={1.3} color="#ffffff" />
      <directionalLight position={[-5, -2, 3]} intensity={0.85} color={accent} />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={2.4} position={[0, 5, 4]} scale={[10, 4, 1]} />
        <Lightformer form="ring" intensity={1.4} color={accent} position={[4, 1, -2]} scale={4} />
        <Lightformer form="rect" intensity={1.2} position={[-5, -2, 2]} scale={[6, 4, 1]} />
      </Environment>

      <PrismMesh
        progressRef={progressRef}
        pointerRef={pointerRef}
        accent={accent}
        ambientMotion={ambientMotion}
      />

      <group>
        {projects.map((item, idx) => (
          <CurvedScreen
            key={item.href}
            item={item}
            index={idx}
            total={projects.length}
            progressRef={progressRef}
          />
        ))}
      </group>
    </>
  )
}

export function PrismHeroScrollShowcase({
  heroWord = "WORKS",
  statementTitle = "Built end to end.",
  statementSub = "Full-stack web apps, transactional REST APIs, and C systems fundamentals.",
  accent = "#5b56d6",
  locale,
  projects,
  scrollLength = 340,
}: PrismHeroScrollShowcaseProps) {
  const wrapRef = useRef<HTMLElement>(null)
  const progressRef = useRef(0)
  const pointerRef = useRef({ x: 0, y: 0 })
  const invalidateRef = useRef<(() => void) | null>(null)

  const [ui, setUi] = useState({
    progress: 0,
    activeIndex: 0,
    reduced: false,
    ready: false,
    ambientMotion: false,
  })

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const ambientMotion = window.matchMedia("(hover: hover) and (pointer: fine)").matches
    setUi((s) => ({ ...s, reduced, ready: true, ambientMotion }))
    if (reduced) return

    let raf = 0
    const update = () => {
      const el = wrapRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const max = Math.max(1, el.offsetHeight - window.innerHeight)
      const p = clamp01(-rect.top / max)
      progressRef.current = p

      const carouselT = clamp01((p - 0.22) / 0.44)
      const idx = Math.round(carouselT * (projects.length - 1)) % projects.length

      setUi((prev) =>
        Math.abs(prev.progress - p) > 0.004 || prev.activeIndex !== idx
          ? { ...prev, progress: p, activeIndex: idx }
          : prev,
      )
      invalidateRef.current?.()
    }

    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }
    const onMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2
      pointerRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2
      invalidateRef.current?.()
    }

    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", update)
    window.addEventListener("pointermove", onMove, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", update)
      window.removeEventListener("pointermove", onMove)
    }
  }, [projects.length])

  const p = ui.progress
  const heroWordOpacity = 1 - smoothstep(0.18, 0.34, p)
  const heroWordScale = 1 + p * 0.42
  const carouselUiOpacity = smoothstep(0.24, 0.36, p) * (1 - smoothstep(0.62, 0.72, p))
  const wipeScale = smoothstep(0.62, 0.84, p)
  const statementOpacity = smoothstep(0.74, 0.88, p)
  const active = projects[ui.activeIndex] ?? projects[0]

  if (ui.reduced) {
    return (
      <section
        data-no-translate
        style={{
          padding: "7.5rem var(--gutter) 3rem",
          borderBottom: "1px dashed var(--c-line)",
        }}
      >
        <div className="shell" style={{ display: "grid", gap: "1rem" }}>
          <span className="http-badge http-badge--post" style={{ width: "fit-content" }}>
            {t(locale, "GET /works · {count} FEATURED", { count: projects.length })}
          </span>
          <h2
            aria-hidden="true"
            style={{
              fontSize: "clamp(3.2rem, 11vw, 8.5rem)",
              fontWeight: 700,
              letterSpacing: "-0.055em",
              lineHeight: 0.9,
              margin: 0,
            }}
          >
            {heroWord}
          </h2>
          <p style={{ maxWidth: "56ch", color: "var(--c-muted)", fontSize: "1.1rem" }}>
            {statementTitle} {statementSub}
          </p>
        </div>
      </section>
    )
  }

  return (
    <section
      data-no-translate
      ref={wrapRef}
      style={{
        position: "relative",
        height: `${scrollLength}vh`,
        background: "var(--c-bg)",
      }}
      aria-label="Prism works showcase"
    >
      <div
        style={{
          position: "sticky",
          top: 0,
          height: "100svh",
          width: "100%",
          overflow: "hidden",
          display: "grid",
          placeItems: "center",
          backgroundImage: "radial-gradient(var(--c-dot) 1.15px, transparent 1.15px)",
          backgroundSize: "24px 24px",
        }}
      >
        {/* Beat 0: Giant "WORKS" display word behind the refractive 3D prism */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
            pointerEvents: "none",
            opacity: heroWordOpacity,
            transform: `scale(${heroWordScale})`,
            willChange: "transform, opacity",
          }}
        >
          <h2
            aria-hidden="true"
            style={{
              margin: 0,
              fontSize: "clamp(4.2rem, 22vw, 19rem)",
              fontWeight: 700,
              letterSpacing: "-0.06em",
              lineHeight: 0.88,
              color: "var(--c-fg)",
              userSelect: "none",
            }}
          >
            {heroWord}
          </h2>
        </div>

        {/* Single WebGL Canvas: Prism + Curved Screen Carousel */}
        {ui.ready && (
          <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }} aria-hidden="true">
            <Canvas
              dpr={1}
              frameloop="demand"
              onCreated={({ invalidate }) => {
                invalidateRef.current = invalidate
                invalidate()
              }}
              camera={{ position: [0, 0, 5.4], fov: 44 }}
              gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
            >
              <PrismScene
                projects={projects}
                progressRef={progressRef}
                pointerRef={pointerRef}
                accent={accent}
                ambientMotion={ui.ambientMotion}
              />
            </Canvas>
          </div>
        )}

        {/* Beat 0 footer cue */}
        <div
          style={{
            position: "absolute",
            bottom: "1.6rem",
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            fontFamily: "var(--f-mono)",
            fontSize: "0.72rem",
            letterSpacing: "0.08em",
            color: "var(--c-muted)",
            opacity: heroWordOpacity,
            pointerEvents: "none",
            whiteSpace: "nowrap",
          }}
        >
          <span>{t(locale, "PRISM SHOWCASE")}</span>
          <span>&middot;</span>
          <span>{t(locale, "SCROLL ↓")}</span>
        </div>

        {/* Beat 1: Active curved-carousel project caption */}
        {active && (
          <div
            style={{
              position: "absolute",
              bottom: "clamp(1rem, 2.8vh, 2.2rem)",
              left: "50%",
              transform: "translateX(-50%)",
              width: "min(92vw, 540px)",
              padding: "0.8rem 1.15rem",
              borderRadius: "10px",
              border: "1.5px solid var(--c-accent)",
              background: "color-mix(in srgb, var(--c-surface) 94%, transparent)",
              boxShadow: "5px 5px 0 rgb(91 86 214 / 0.16)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "1rem",
              opacity: carouselUiOpacity,
              pointerEvents: carouselUiOpacity > 0.35 ? "auto" : "none",
              zIndex: 4,
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontFamily: "var(--f-mono)",
                  fontSize: "0.68rem",
                  color: "var(--c-accent-ink)",
                }}
              >
                {active.tag} &middot; {active.date}
              </div>
              <div
                style={{
                  fontSize: "1.12rem",
                  fontWeight: 600,
                  letterSpacing: "-0.02em",
                  color: "var(--c-fg)",
                }}
              >
                {active.title}
              </div>
              <div
                style={{
                  fontSize: "0.82rem",
                  color: "var(--c-muted)",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {active.subtitle}
              </div>
            </div>
            <a
              className="prism-caption-link"
              tabIndex={carouselUiOpacity > 0.35 ? 0 : -1}
              href={active.href}
              style={{
                flexShrink: 0,
                padding: "0.52rem 0.95rem",
                borderRadius: "6px",
                background: "var(--c-accent)",
                color: "#ffffff",
                fontFamily: "var(--f-mono)",
                fontSize: "0.74rem",
                fontWeight: 500,
                textDecoration: "none",
              }}
            >
              {t(locale, "Open →")}
            </a>
          </div>
        )}

        {/* Beat 2: Inverted Statement Wipe with chromatic hint */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#121216",
            backgroundImage: "radial-gradient(rgb(255 255 255 / 0.08) 1px, transparent 1px)",
            backgroundSize: "26px 26px",
            clipPath: `inset(${(1 - wipeScale) * 100}% 0% 0% 0%)`,
            display: "grid",
            placeItems: "center",
            padding: "var(--gutter)",
            zIndex: 5,
            pointerEvents: "none",
          }}
          aria-hidden={statementOpacity < 0.2}
        >
          <div
            style={{
              textAlign: "center",
              maxWidth: "760px",
              opacity: statementOpacity,
              transform: `scale(${0.92 + statementOpacity * 0.08})`,
            }}
          >
            <div
              style={{
                fontFamily: "var(--f-mono)",
                fontSize: "0.74rem",
                letterSpacing: "0.1em",
                color: "#a9a6ff",
                marginBottom: "0.85rem",
              }}
            >
              {t(locale, "INDEX / ALL PUBLIC REPOSITORIES")}
            </div>
            <h2
              style={{
                margin: 0,
                fontSize: "clamp(2.4rem, 6.2vw, 5.4rem)",
                fontWeight: 700,
                letterSpacing: "-0.045em",
                lineHeight: 0.98,
                color: "#f4f4f8",
                textShadow: `-2px 0 0 rgb(91 86 214 / 0.55), 2px 0 0 rgb(45 212 191 / 0.35)`,
              }}
            >
              {statementTitle}
            </h2>
            <p
              style={{
                margin: "1rem auto 0",
                maxWidth: "48ch",
                color: "#b0b0c2",
                fontSize: "clamp(1rem, 1.4vw, 1.2rem)",
                lineHeight: 1.5,
              }}
            >
              {statementSub}
            </p>
            <div
              style={{
                marginTop: "1.6rem",
                fontFamily: "var(--f-mono)",
                fontSize: "0.72rem",
                color: "#a9a6ff",
              }}
            >
              {t(locale, "CONTINUE TO REPOSITORY INDEX ↓")}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default PrismHeroScrollShowcase
