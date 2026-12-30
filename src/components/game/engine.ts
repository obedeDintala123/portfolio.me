import * as THREE from "three"

/**
 * Packet Pilot: a small 3D rail shooter.
 * You pilot a request packet through the network: dodge or shoot bugs (asteroids),
 * take down malicious traffic (enemy ships that fire back) and grab engineering power-ups.
 * The ship moves freely on the X/Y plane while the world streams towards the camera.
 */

export type StackLayer = "Frontend" | "API" | "Database"
export type PowerKind = "cache" | "ratelimit" | "loadbalancer" | "retry"

export type HudState = {
  score: number
  uptime: number
  layer: StackLayer
  powers: { kind: PowerKind; left: number }[]
}

export type GameEvents = {
  onHud: (hud: HudState) => void
  onGameOver: (score: number) => void
}

type EntityKind = "bug" | "bot" | "power" | "enemyShot" | "shot"

type Entity = {
  kind: EntityKind
  obj: THREE.Object3D
  vel: THREE.Vector3
  radius: number
  hp: number
  value: number
  spin?: THREE.Vector3
  baseX?: number
  age: number
  freq?: number
  amp?: number
  fireCd?: number
  hitT: number
  power?: PowerKind
  dead?: boolean
}

type Burst = { points: THREE.Points; vel: Float32Array; life: number; max: number }

const MAX_UPTIME = 3
const SPAWN_Z = -150
const DESPAWN_Z = 16
const BG = 0x0e0e13

const LAYER_COLORS: Record<StackLayer, number> = {
  Frontend: 0x5b56d6,
  API: 0x22b8cf,
  Database: 0xf5a524,
}

const BUG_LABELS = ["500", "NULL", "TIMEOUT", "404", "NaN", "undefined", "SEGFAULT", "CORS", "502", "DEADLOCK"]
const BOT_LABELS = ["DDoS", "SQLi", "BOT", "SPAM", "XSS"]
const POWER_LABELS: Record<PowerKind, string> = {
  cache: "CACHE",
  ratelimit: "RATE LIMIT",
  loadbalancer: "LOAD BAL",
  retry: "RETRY",
}
const POWER_COLORS: Record<PowerKind, string> = {
  cache: "#22b8cf",
  ratelimit: "#8f8bff",
  loadbalancer: "#4ade80",
  retry: "#f5a524",
}
const POWER_DURATION: Record<PowerKind, number> = { cache: 10, ratelimit: 8, loadbalancer: 10, retry: 0 }

const rand = (a: number, b: number) => a + Math.random() * (b - a)
const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)]

export function createGame(host: HTMLElement, events: GameEvents, opts: { reducedMotion: boolean }) {
  // ---------- renderer / scene ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setClearColor(BG)
  renderer.domElement.style.display = "block"
  renderer.domElement.style.width = "100%"
  renderer.domElement.style.height = "100%"
  renderer.domElement.style.touchAction = "none"
  host.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  scene.fog = new THREE.Fog(BG, 45, 150)

  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 220)
  camera.position.set(0, 2.4, 11)

  scene.add(new THREE.HemisphereLight(0xd6d4ff, 0x15151c, 1.2))
  const sun = new THREE.DirectionalLight(0xffffff, 1.8)
  sun.position.set(5, 9, 8)
  scene.add(sun)

  const disposables: { dispose: () => void }[] = []
  const track = <T extends { dispose: () => void }>(item: T) => {
    disposables.push(item)
    return item
  }

  // ---------- environment: grid tunnel + data particles ----------
  const GRID_SIZE = 240
  const GRID_DIV = 60
  const CELL = GRID_SIZE / GRID_DIV
  const makeGrid = (y: number, opacity: number) => {
    const grid = new THREE.GridHelper(GRID_SIZE, GRID_DIV, LAYER_COLORS.Frontend, LAYER_COLORS.Frontend)
    const mat = grid.material as THREE.LineBasicMaterial
    mat.transparent = true
    mat.opacity = opacity
    grid.position.set(0, y, -GRID_SIZE / 2 + 20)
    track(grid.geometry)
    track(mat)
    scene.add(grid)
    return grid
  }
  const floor = makeGrid(-6, 0.55)
  const ceiling = makeGrid(7.5, 0.16)

  const PARTICLES = opts.reducedMotion ? 260 : 700
  const particleGeo = track(new THREE.BufferGeometry())
  const particlePos = new Float32Array(PARTICLES * 3)
  for (let i = 0; i < PARTICLES; i++) {
    particlePos[i * 3] = rand(-45, 45)
    particlePos[i * 3 + 1] = rand(-18, 22)
    particlePos[i * 3 + 2] = rand(-170, 12)
  }
  particleGeo.setAttribute("position", new THREE.BufferAttribute(particlePos, 3))
  const particleMat = track(
    new THREE.PointsMaterial({ color: 0xc7c5ff, size: 0.16, transparent: true, opacity: 0.75, depthWrite: false }),
  )
  scene.add(new THREE.Points(particleGeo, particleMat))

  // ---------- shared geometries / materials ----------
  const geo = {
    bug: track(new THREE.IcosahedronGeometry(1, 0)),
    botBody: track(new THREE.OctahedronGeometry(0.85, 0)),
    botRing: track(new THREE.TorusGeometry(1.15, 0.09, 8, 28)),
    shot: track(new THREE.BoxGeometry(0.09, 0.09, 1.1)),
    enemyShot: track(new THREE.SphereGeometry(0.24, 10, 8)),
    power: track(new THREE.BoxGeometry(0.95, 0.95, 0.95)),
  }
  const mat = {
    bugA: track(new THREE.MeshStandardMaterial({ color: 0xff4d4f, emissive: 0x3a0708, flatShading: true, roughness: 0.6 })),
    bugB: track(new THREE.MeshStandardMaterial({ color: 0xff8a3d, emissive: 0x341405, flatShading: true, roughness: 0.6 })),
    botBody: track(new THREE.MeshStandardMaterial({ color: 0x2b2c32, metalness: 0.5, roughness: 0.35, flatShading: true })),
    botRing: track(new THREE.MeshBasicMaterial({ color: 0xff4d4f })),
    shot: track(new THREE.MeshBasicMaterial({ color: 0xd6d4ff })),
    enemyShot: track(new THREE.MeshBasicMaterial({ color: 0xff5a5f })),
  }
  const powerMats = Object.fromEntries(
    (Object.keys(POWER_LABELS) as PowerKind[]).map((k) => [
      k,
      track(
        new THREE.MeshStandardMaterial({
          color: POWER_COLORS[k],
          emissive: POWER_COLORS[k],
          emissiveIntensity: 0.55,
          transparent: true,
          opacity: 0.85,
        }),
      ),
    ]),
  ) as Record<PowerKind, THREE.MeshStandardMaterial>
  const powerEdges = track(new THREE.EdgesGeometry(geo.power))
  const powerEdgeMat = track(new THREE.LineBasicMaterial({ color: 0xffffff }))

  // text labels rendered to canvas textures (cached)
  const labelCache = new Map<string, THREE.SpriteMaterial>()
  const labelMaterial = (text: string, color: string) => {
    const key = `${text}|${color}`
    const cached = labelCache.get(key)
    if (cached) return cached
    const canvas = document.createElement("canvas")
    canvas.width = 256
    canvas.height = 64
    const ctx = canvas.getContext("2d")
    if (ctx) {
      ctx.font = "600 34px 'JetBrains Mono', ui-monospace, monospace"
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.lineWidth = 6
      ctx.strokeStyle = "rgba(14,14,19,0.9)"
      ctx.strokeText(text, 128, 34)
      ctx.fillStyle = color
      ctx.fillText(text, 128, 34)
    }
    const texture = track(new THREE.CanvasTexture(canvas))
    texture.colorSpace = THREE.SRGBColorSpace
    const material = track(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }))
    labelCache.set(key, material)
    return material
  }
  const makeLabel = (text: string, color: string, y: number, scale = 1) => {
    const sprite = new THREE.Sprite(labelMaterial(text, color))
    sprite.scale.set(2.6 * scale, 0.65 * scale, 1)
    sprite.position.y = y
    return sprite
  }

  // ---------- player ship ----------
  const ship = new THREE.Group()
  const hull = new THREE.Mesh(
    track(new THREE.ConeGeometry(0.42, 1.9, 6)),
    track(new THREE.MeshStandardMaterial({ color: 0xf4f4f8, roughness: 0.35, metalness: 0.2, flatShading: true })),
  )
  hull.rotation.x = -Math.PI / 2
  ship.add(hull)
  const accentMat = track(new THREE.MeshStandardMaterial({ color: 0x5b56d6, roughness: 0.4, metalness: 0.3, flatShading: true }))
  const wings = new THREE.Mesh(track(new THREE.BoxGeometry(2.5, 0.08, 0.7)), accentMat)
  wings.position.set(0, -0.05, 0.35)
  ship.add(wings)
  const fin = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.6, 0.55)), accentMat)
  fin.position.set(0, 0.3, 0.55)
  ship.add(fin)
  for (const side of [-1, 1]) {
    const tip = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.32, 0.5)), accentMat)
    tip.position.set(side * 1.22, 0.08, 0.4)
    ship.add(tip)
  }
  const engine = new THREE.Mesh(track(new THREE.SphereGeometry(0.24, 12, 10)), track(new THREE.MeshBasicMaterial({ color: 0x8f8bff })))
  engine.position.z = 0.98
  ship.add(engine)
  const engineLight = new THREE.PointLight(0x8f8bff, 5, 7)
  engineLight.position.z = 1.2
  ship.add(engineLight)
  const shield = new THREE.Mesh(
    track(new THREE.IcosahedronGeometry(1.65, 1)),
    track(new THREE.MeshBasicMaterial({ color: 0x8f8bff, wireframe: true, transparent: true, opacity: 0.45 })),
  )
  shield.visible = false
  ship.add(shield)
  scene.add(ship)

  // ---------- state ----------
  type Phase = "idle" | "playing" | "paused" | "over"
  let phase: Phase = "idle"
  let entities: Entity[] = []
  const bursts: Burst[] = []
  let elapsed = 0
  let score = 0
  let uptime = MAX_UPTIME
  let invuln = 0
  let fireCd = 0
  let bugTimer = 1
  let botTimer = 7
  let powerTimer = 11
  let shake = 0
  let layer: StackLayer = "Frontend"
  const powers: Record<PowerKind, number> = { cache: 0, ratelimit: 0, loadbalancer: 0, retry: 0 }
  const bounds = { x: 7, y: 3.6 }
  const shipVel = new THREE.Vector2()

  const keys = new Set<string>()
  let firing = false
  let pointer: { id: number; startX: number; startY: number; shipX: number; shipY: number } | null = null

  // ---------- helpers ----------
  const addEntity = (e: Entity) => {
    scene.add(e.obj)
    entities.push(e)
  }

  const removeEntity = (e: Entity) => {
    e.dead = true
    scene.remove(e.obj)
  }

  const burst = (pos: THREE.Vector3, color: number, count = 26, power = 9) => {
    const n = opts.reducedMotion ? Math.ceil(count / 2) : count
    const g = new THREE.BufferGeometry()
    const p = new Float32Array(n * 3)
    const v = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      p[i * 3] = pos.x
      p[i * 3 + 1] = pos.y
      p[i * 3 + 2] = pos.z
      const dir = new THREE.Vector3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize().multiplyScalar(rand(power * 0.4, power))
      v[i * 3] = dir.x
      v[i * 3 + 1] = dir.y
      v[i * 3 + 2] = dir.z
    }
    g.setAttribute("position", new THREE.BufferAttribute(p, 3))
    const m = new THREE.PointsMaterial({ color, size: 0.32, transparent: true, opacity: 1, depthWrite: false })
    const points = new THREE.Points(g, m)
    scene.add(points)
    bursts.push({ points, vel: v, life: 0.75, max: 0.75 })
  }

  const speed = () => 30 + Math.min(elapsed * 0.32, 42)

  const spawnBug = () => {
    const size = rand(0.7, 1.9)
    const group = new THREE.Group()
    const rock = new THREE.Mesh(geo.bug, Math.random() < 0.5 ? mat.bugA : mat.bugB)
    rock.scale.setScalar(size)
    group.add(rock)
    group.add(makeLabel(pick(BUG_LABELS), "#ffd1d1", size + 0.75, 0.9))
    group.position.set(rand(-bounds.x - 1, bounds.x + 1), rand(-bounds.y - 0.5, bounds.y + 0.5), SPAWN_Z)
    addEntity({
      kind: "bug",
      obj: group,
      vel: new THREE.Vector3(rand(-1.2, 1.2), rand(-0.8, 0.8), speed() * rand(0.95, 1.25)),
      spin: new THREE.Vector3(rand(-1.5, 1.5), rand(-1.5, 1.5), rand(-1, 1)),
      radius: size * 0.95,
      hp: Math.ceil(size * 1.6),
      value: Math.round(30 + size * 25),
      age: 0,
      hitT: 0,
    })
  }

  const spawnBot = () => {
    const group = new THREE.Group()
    const body = new THREE.Mesh(geo.botBody, mat.botBody)
    body.scale.set(1.2, 0.7, 1.2)
    group.add(body)
    const ring = new THREE.Mesh(geo.botRing, mat.botRing)
    ring.rotation.x = Math.PI / 2
    group.add(ring)
    group.add(makeLabel(pick(BOT_LABELS), "#ff8f91", 1.55))
    const baseX = rand(-bounds.x * 0.8, bounds.x * 0.8)
    group.position.set(baseX, rand(-bounds.y * 0.7, bounds.y * 0.9), SPAWN_Z)
    addEntity({
      kind: "bot",
      obj: group,
      vel: new THREE.Vector3(0, 0, speed() * 0.5),
      radius: 1.2,
      hp: 3 + Math.floor(elapsed / 60),
      value: 150,
      baseX,
      freq: rand(0.8, 1.6),
      amp: rand(1.5, 3.5),
      fireCd: rand(0.8, 1.6),
      age: 0,
      hitT: 0,
    })
  }

  const spawnPower = () => {
    const kind = uptime < MAX_UPTIME && Math.random() < 0.35 ? "retry" : pick<PowerKind>(["cache", "ratelimit", "loadbalancer"])
    const group = new THREE.Group()
    const cube = new THREE.Mesh(geo.power, powerMats[kind])
    cube.add(new THREE.LineSegments(powerEdges, powerEdgeMat))
    group.add(cube)
    group.add(makeLabel(POWER_LABELS[kind], POWER_COLORS[kind], 1.15, 0.9))
    group.position.set(rand(-bounds.x * 0.8, bounds.x * 0.8), rand(-bounds.y * 0.8, bounds.y * 0.8), SPAWN_Z)
    addEntity({
      kind: "power",
      obj: group,
      vel: new THREE.Vector3(0, 0, speed() * 0.8),
      spin: new THREE.Vector3(0.9, 1.4, 0),
      radius: 1,
      hp: 1,
      value: 25,
      power: kind,
      age: 0,
      hitT: 0,
    })
  }

  const fire = () => {
    const spread = powers.loadbalancer > 0 ? [-1, 0, 1] : [0]
    for (const s of spread) {
      const m = new THREE.Mesh(geo.shot, mat.shot)
      m.position.set(ship.position.x + s * 0.5, ship.position.y, ship.position.z - 1.2)
      addEntity({
        kind: "shot",
        obj: m,
        vel: new THREE.Vector3(s * 7, 0, -110),
        radius: 0.35,
        hp: 1,
        value: 0,
        age: 0,
        hitT: 0,
      })
    }
    fireCd = powers.cache > 0 ? 0.075 : 0.17
  }

  const enemyFire = (from: THREE.Vector3) => {
    const m = new THREE.Mesh(geo.enemyShot, mat.enemyShot)
    m.position.copy(from)
    const target = ship.position.clone().add(new THREE.Vector3(shipVel.x * 0.25, shipVel.y * 0.25, 0))
    const dir = target.sub(from).normalize().multiplyScalar(30 + elapsed * 0.1)
    addEntity({ kind: "enemyShot", obj: m, vel: dir, radius: 0.3, hp: 1, value: 0, age: 0, hitT: 0 })
  }

  const setLayer = (next: StackLayer) => {
    if (next === layer) return
    layer = next
    const c = LAYER_COLORS[next]
    for (const grid of [floor, ceiling]) (grid.material as THREE.LineBasicMaterial).color.setHex(c)
  }

  let lastHud = ""
  const emitHud = (force = false) => {
    const hud: HudState = {
      score: Math.floor(score),
      uptime,
      layer,
      powers: (["cache", "ratelimit", "loadbalancer"] as PowerKind[])
        .filter((k) => powers[k] > 0)
        .map((k) => ({ kind: k, left: Math.ceil(powers[k]) })),
    }
    const key = JSON.stringify(hud)
    if (force || key !== lastHud) {
      lastHud = key
      events.onHud(hud)
    }
  }

  const hitPlayer = () => {
    if (invuln > 0) return
    if (powers.ratelimit > 0) return
    uptime -= 1
    invuln = 1.6
    shake = opts.reducedMotion ? 0 : 0.6
    burst(ship.position, 0xff4d4f, 34, 7)
    emitHud(true)
    if (uptime <= 0) {
      phase = "over"
      ship.visible = false
      burst(ship.position, 0xd6d4ff, 60, 12)
      events.onGameOver(Math.floor(score))
    }
  }

  const collect = (kind: PowerKind) => {
    if (kind === "retry") {
      if (uptime < MAX_UPTIME) uptime += 1
      else score += 100
    } else {
      powers[kind] = POWER_DURATION[kind]
    }
    score += 25
    emitHud(true)
  }

  // ---------- input ----------
  const MOVE_KEYS = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "KeyW", "KeyA", "KeyS", "KeyD", "Space"])
  const onKeyDown = (e: KeyboardEvent) => {
    if (phase !== "playing") return
    if (MOVE_KEYS.has(e.code)) e.preventDefault()
    keys.add(e.code)
  }
  const onKeyUp = (e: KeyboardEvent) => keys.delete(e.code)
  const onBlur = () => keys.clear()

  const canvas = renderer.domElement
  const onPointerDown = (e: PointerEvent) => {
    if (phase !== "playing" || pointer) return
    canvas.setPointerCapture(e.pointerId)
    pointer = { id: e.pointerId, startX: e.clientX, startY: e.clientY, shipX: ship.position.x, shipY: ship.position.y }
    firing = true
  }
  const onPointerMove = (e: PointerEvent) => {
    if (!pointer || e.pointerId !== pointer.id) return
    const rect = canvas.getBoundingClientRect()
    const unitsPerPxX = ((bounds.x * 2) / rect.width) * 1.5
    const unitsPerPxY = ((bounds.y * 2) / rect.height) * 1.5
    pointerTarget.set(
      THREE.MathUtils.clamp(pointer.shipX + (e.clientX - pointer.startX) * unitsPerPxX, -bounds.x, bounds.x),
      THREE.MathUtils.clamp(pointer.shipY - (e.clientY - pointer.startY) * unitsPerPxY, -bounds.y, bounds.y),
    )
    pointerActive = true
  }
  const onPointerUp = (e: PointerEvent) => {
    if (!pointer || e.pointerId !== pointer.id) return
    pointer = null
    pointerActive = false
    firing = false
  }
  const pointerTarget = new THREE.Vector2()
  let pointerActive = false

  window.addEventListener("keydown", onKeyDown)
  window.addEventListener("keyup", onKeyUp)
  window.addEventListener("blur", onBlur)
  canvas.addEventListener("pointerdown", onPointerDown)
  canvas.addEventListener("pointermove", onPointerMove)
  canvas.addEventListener("pointerup", onPointerUp)
  canvas.addEventListener("pointercancel", onPointerUp)

  // ---------- resize ----------
  const resize = () => {
    const w = host.clientWidth || 1
    const h = host.clientHeight || 1
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    // keep the playfield inside the visible frustum at the ship's depth
    const dist = camera.position.z
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * dist
    const halfW = halfH * camera.aspect
    bounds.y = Math.min(3.8, halfH * 0.62)
    bounds.x = Math.min(7.5, halfW * 0.78)
    camera.updateProjectionMatrix()
  }
  const ro = new ResizeObserver(resize)
  ro.observe(host)
  resize()

  // ---------- update ----------
  const tmp = new THREE.Vector3()

  const updateWorld = (dt: number, flow: number) => {
    // grids scroll towards the camera
    for (const grid of [floor, ceiling]) {
      grid.position.z += flow * dt
      if (grid.position.z > -GRID_SIZE / 2 + 20 + CELL) grid.position.z -= CELL
    }
    const pos = particleGeo.attributes.position as THREE.BufferAttribute
    const arr = pos.array as Float32Array
    for (let i = 0; i < PARTICLES; i++) {
      arr[i * 3 + 2] += flow * 1.4 * dt
      if (arr[i * 3 + 2] > 12) arr[i * 3 + 2] -= 182
    }
    pos.needsUpdate = true

    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i]
      b.life -= dt
      const p = b.points.geometry.attributes.position as THREE.BufferAttribute
      const a = p.array as Float32Array
      for (let j = 0; j < a.length; j++) a[j] += b.vel[j] * dt
      p.needsUpdate = true
      const m = b.points.material as THREE.PointsMaterial
      m.opacity = Math.max(0, b.life / b.max)
      if (b.life <= 0) {
        scene.remove(b.points)
        b.points.geometry.dispose()
        m.dispose()
        bursts.splice(i, 1)
      }
    }
  }

  const updatePlay = (dt: number) => {
    elapsed += dt
    score += dt * 10
    setLayer(elapsed < 45 ? "Frontend" : elapsed < 95 ? "API" : "Database")

    // timers
    for (const k of ["cache", "ratelimit", "loadbalancer"] as PowerKind[]) powers[k] = Math.max(0, powers[k] - dt)
    invuln = Math.max(0, invuln - dt)
    fireCd = Math.max(0, fireCd - dt)

    // movement
    if (pointerActive) {
      const k = 1 - Math.exp(-14 * dt)
      const nx = THREE.MathUtils.lerp(ship.position.x, pointerTarget.x, k)
      const ny = THREE.MathUtils.lerp(ship.position.y, pointerTarget.y, k)
      shipVel.set((nx - ship.position.x) / dt, (ny - ship.position.y) / dt)
      ship.position.x = nx
      ship.position.y = ny
    } else {
      const ix = (keys.has("ArrowRight") || keys.has("KeyD") ? 1 : 0) - (keys.has("ArrowLeft") || keys.has("KeyA") ? 1 : 0)
      const iy = (keys.has("ArrowUp") || keys.has("KeyW") ? 1 : 0) - (keys.has("ArrowDown") || keys.has("KeyS") ? 1 : 0)
      const target = new THREE.Vector2(ix, iy)
      if (target.lengthSq() > 1) target.normalize()
      target.multiplyScalar(12)
      shipVel.lerp(target, 1 - Math.exp(-10 * dt))
      ship.position.x = THREE.MathUtils.clamp(ship.position.x + shipVel.x * dt, -bounds.x, bounds.x)
      ship.position.y = THREE.MathUtils.clamp(ship.position.y + shipVel.y * dt, -bounds.y, bounds.y)
    }
    ship.rotation.z = THREE.MathUtils.lerp(ship.rotation.z, -shipVel.x * 0.055, 1 - Math.exp(-8 * dt))
    ship.rotation.x = THREE.MathUtils.lerp(ship.rotation.x, shipVel.y * 0.035, 1 - Math.exp(-8 * dt))
    ship.visible = invuln > 0 ? Math.floor(invuln * 12) % 2 === 0 : true
    shield.visible = powers.ratelimit > 0
    shield.rotation.y += dt * 1.5

    if ((firing || keys.has("Space")) && fireCd <= 0) fire()

    // spawning
    bugTimer -= dt
    botTimer -= dt
    powerTimer -= dt
    if (bugTimer <= 0) {
      spawnBug()
      if (elapsed > 60 && Math.random() < 0.3) spawnBug()
      bugTimer = Math.max(0.32, 1.25 - elapsed * 0.011) * rand(0.7, 1.3)
    }
    if (botTimer <= 0) {
      spawnBot()
      botTimer = Math.max(1.8, 5.2 - elapsed * 0.03) * rand(0.8, 1.2)
    }
    if (powerTimer <= 0) {
      spawnPower()
      powerTimer = rand(11, 16)
    }

    // entities
    const shots: Entity[] = []
    const targets: Entity[] = []
    for (const e of entities) {
      if (e.dead) continue
      e.age += dt
      e.obj.position.addScaledVector(e.vel, dt)
      if (e.spin) {
        const body = e.obj.children[0]
        body.rotation.x += e.spin.x * dt
        body.rotation.y += e.spin.y * dt
        body.rotation.z += e.spin.z * dt
      }
      if (e.hitT > 0) {
        e.hitT = Math.max(0, e.hitT - dt)
        e.obj.scale.setScalar(1 + e.hitT * 2)
      }
      if (e.kind === "bot") {
        e.obj.position.x = (e.baseX ?? 0) + Math.sin(e.age * (e.freq ?? 1)) * (e.amp ?? 2)
        e.obj.children[1].rotation.z += dt * 3
        const z = e.obj.position.z
        if (z > -85 && z < -10) {
          e.fireCd = (e.fireCd ?? 1) - dt
          if (e.fireCd <= 0) {
            enemyFire(tmp.copy(e.obj.position).add(new THREE.Vector3(0, 0, 1.2)))
            e.fireCd = Math.max(0.9, 2 - elapsed * 0.01) * rand(0.8, 1.2)
          }
        }
      }
      if (e.obj.position.z > DESPAWN_Z || e.obj.position.z < SPAWN_Z - 20) {
        removeEntity(e)
        continue
      }
      if (e.kind === "shot") shots.push(e)
      else if (e.kind === "bug" || e.kind === "bot") targets.push(e)
    }

    // shots vs bugs/bots
    for (const s of shots) {
      for (const t of targets) {
        if (t.dead || s.dead) continue
        const dx = s.obj.position.x - t.obj.position.x
        const dy = s.obj.position.y - t.obj.position.y
        const dz = s.obj.position.z - t.obj.position.z
        if (dx * dx + dy * dy < (t.radius + s.radius) ** 2 && Math.abs(dz) < t.radius + 1.6) {
          removeEntity(s)
          t.hp -= 1
          t.hitT = 0.12
          if (t.hp <= 0) {
            removeEntity(t)
            score += t.value
            burst(t.obj.position, t.kind === "bot" ? 0xff4d4f : 0xff8a3d, t.kind === "bot" ? 40 : 26)
          }
        }
      }
    }

    // everything vs player
    const p = ship.position
    for (const e of entities) {
      if (e.dead || e.kind === "shot") continue
      const dz = e.obj.position.z - p.z
      if (Math.abs(dz) > e.radius + 0.9) continue
      const dx = e.obj.position.x - p.x
      const dy = e.obj.position.y - p.y
      const reach = e.radius + (powers.ratelimit > 0 && e.kind !== "power" ? 1.5 : 0.75)
      if (dx * dx + dy * dy > reach * reach) continue
      if (e.kind === "power") {
        removeEntity(e)
        burst(e.obj.position, new THREE.Color(POWER_COLORS[e.power ?? "cache"]).getHex(), 22, 6)
        collect(e.power ?? "cache")
        continue
      }
      if (powers.ratelimit > 0) {
        removeEntity(e)
        score += e.value * 0.5
        burst(e.obj.position, 0x8f8bff, 20)
        continue
      }
      if (invuln > 0) continue
      removeEntity(e)
      hitPlayer()
      if (phase !== "playing") break
    }

    entities = entities.filter((e) => !e.dead)
    emitHud()
  }

  // ---------- loop ----------
  let raf = 0
  let last = performance.now()
  let idleT = 0
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now

    if (phase === "paused") return

    if (phase === "playing") {
      updatePlay(dt)
      updateWorld(dt, speed())
    } else {
      idleT += dt
      updateWorld(dt, phase === "over" ? 8 : 18)
      if (phase === "idle") {
        ship.position.set(Math.sin(idleT * 0.8) * 1.5, Math.sin(idleT * 1.3) * 0.6 - 0.5, 0)
        ship.rotation.z = -Math.cos(idleT * 0.8) * 0.25
      }
    }

    // camera follows the ship a little, plus hit shake
    const cx = ship.position.x * 0.35
    const cy = 2.4 + ship.position.y * 0.3
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, cx, 1 - Math.exp(-5 * dt))
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, cy, 1 - Math.exp(-5 * dt))
    if (shake > 0) {
      shake = Math.max(0, shake - dt)
      camera.position.x += rand(-1, 1) * shake * 0.5
      camera.position.y += rand(-1, 1) * shake * 0.5
    }
    camera.lookAt(ship.position.x * 0.2, ship.position.y * 0.2 - 0.4, -25)
    engineLight.intensity = 4 + Math.sin(now * 0.02) * 1.2

    renderer.render(scene, camera)
  }
  raf = requestAnimationFrame(frame)

  // ---------- public api ----------
  const reset = () => {
    for (const e of entities) scene.remove(e.obj)
    entities = []
    elapsed = 0
    score = 0
    uptime = MAX_UPTIME
    invuln = 0
    fireCd = 0
    bugTimer = 1
    botTimer = 7
    powerTimer = 11
    shake = 0
    for (const k of Object.keys(powers) as PowerKind[]) powers[k] = 0
    setLayer("Frontend")
    layer = "Frontend"
    ship.position.set(0, -0.5, 0)
    ship.rotation.set(0, 0, 0)
    ship.visible = true
    shipVel.set(0, 0)
    keys.clear()
    pointer = null
    pointerActive = false
    firing = false
  }

  return {
    start() {
      reset()
      phase = "playing"
      last = performance.now()
      emitHud(true)
    },
    pause() {
      if (phase === "playing") {
        phase = "paused"
        keys.clear()
        pointer = null
        pointerActive = false
        firing = false
      }
    },
    resume() {
      if (phase === "paused") {
        phase = "playing"
        last = performance.now()
      }
    },
    get phase() {
      return phase
    },
    destroy() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("keyup", onKeyUp)
      window.removeEventListener("blur", onBlur)
      canvas.removeEventListener("pointerdown", onPointerDown)
      canvas.removeEventListener("pointermove", onPointerMove)
      canvas.removeEventListener("pointerup", onPointerUp)
      canvas.removeEventListener("pointercancel", onPointerUp)
      for (const b of bursts) {
        b.points.geometry.dispose()
        ;(b.points.material as THREE.PointsMaterial).dispose()
      }
      for (const d of disposables) d.dispose()
      renderer.dispose()
      canvas.remove()
    },
  }
}

export type Game = ReturnType<typeof createGame>
