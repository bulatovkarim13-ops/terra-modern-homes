import { architecture, type Shape } from './architecture'
import type { Options } from '../config/calculator'
export type Viewer = {
  update: (o: Options, night: boolean) => void
  zoom: (delta: number) => void
  rotate: () => void
  reset: () => void
  destroy: () => void
}
export type Camera = {
  angle: number
  pitch: number
  size: number
  width: number
  height: number
  drag: boolean
}
export type Engine = {
  set: (items: Shape[], night: boolean) => void
  draw: (c: Camera) => void
  dispose: () => void
}
export async function createViewer(
  el: HTMLElement,
  lite: boolean,
  fallback: () => void,
): Promise<Viewer | undefined> {
  const canvas = document.createElement('canvas')
  let engine: Engine
  if (!lite) {
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })
    if (!gl) {
      fallback()
      return
    }
    engine = (await import('./webgl')).webgl(canvas, gl)
    canvas.addEventListener('webglcontextlost', fallback)
  } else engine = (await import('./software')).software(canvas)
  el.appendChild(canvas)
  let az = 0.51,
    pitch = 0.39,
    zoom = 1,
    frame = 0,
    dead = false
  const touches = new Map<number, [number, number]>()
  const limit = (v: number, min: number, max: number) => Math.max(min, Math.min(v, max))
  function draw() {
    frame = 0
    const width = el.clientWidth,
      height = el.clientHeight
    if (dead || !width || !height) return
    engine.draw({
      angle: az,
      pitch,
      size: Math.max(30.1, (19 * width) / height) / zoom,
      width,
      height,
      drag: touches.size > 0,
    })
  }
  function render() {
    if (!frame && !dead) frame = requestAnimationFrame(draw)
  }
  const scale = (d: number) => {
    zoom = limit(zoom * d, 0.66, 2.8)
    render()
  }
  const orbit = (dx: number, dy: number) => {
    az += dx
    pitch = limit(pitch + dy, 0.095, 1.35)
    render()
  }
  const distance = () => {
    const [a, b] = [...touches.values()]
    return Math.hypot(a[0] - b[0], a[1] - b[1])
  }
  const down = (e: PointerEvent) => {
    el.setPointerCapture(e.pointerId)
    touches.set(e.pointerId, [e.clientX, e.clientY])
  }
  const move = (e: PointerEvent) => {
    const p = touches.get(e.pointerId)
    if (!p) return
    const d = touches.size === 2 ? distance() : 0
    touches.set(e.pointerId, [e.clientX, e.clientY])
    if (d > 0) scale(distance() / d)
    else orbit((p[0] - e.clientX) * 0.009, (e.clientY - p[1]) * 0.006)
  }
  const up = (e: PointerEvent) => {
    touches.delete(e.pointerId)
    render()
  }
  const wheel = (e: WheelEvent) => {
    e.preventDefault()
    scale(Math.exp(-e.deltaY * 0.0014))
  }
  const key = (e: KeyboardEvent) => {
    const actions: Record<string, () => void> = {
      ArrowLeft: () => orbit(-0.13, 0),
      ArrowRight: () => orbit(0.13, 0),
      ArrowUp: () => orbit(0, 0.1),
      ArrowDown: () => orbit(0, -0.1),
      '+': () => scale(1.14),
      '=': () => scale(1.14),
      '-': () => scale(0.88),
    }
    if (actions[e.key]) {
      e.preventDefault()
      actions[e.key]()
    }
  }
  const observer = new ResizeObserver(render)
  observer.observe(el)
  el.onpointerdown = down
  el.onpointermove = move
  el.onpointerup = up
  el.onpointercancel = up
  el.onlostpointercapture = up
  el.addEventListener('wheel', wheel, { passive: false })
  el.onkeydown = key
  let signature = ''
  return {
    update(o, night) {
      const next = [o.wall, o.tint, o.roof, o.extras.includes(0), night].join(':')
      if (!dead && signature !== next) {
        signature = next
        engine.set(architecture(o, night, lite), night)
        render()
      }
    },
    reset() {
      az = 0.51
      pitch = 0.39
      zoom = 1
      render()
    },
    rotate: () => orbit(0.5, 0),
    zoom: scale,
    destroy() {
      dead = true
      observer.disconnect()
      cancelAnimationFrame(frame)
      el.onpointerdown = null
      el.onpointermove = null
      el.onpointerup = null
      el.onpointercancel = null
      el.onlostpointercapture = null
      el.onkeydown = null
      el.removeEventListener('wheel', wheel)
      canvas.removeEventListener('webglcontextlost', fallback)
      engine.dispose()
      canvas.remove()
    },
  }
}
