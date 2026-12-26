import type { Engine } from './viewer'
import type { Shape } from './architecture'

// Ортографическая проекция тех же объёмов в буфер глубины для устройств без WebGL.
export function software(canvas: HTMLCanvasElement): Engine {
  const ctx = canvas.getContext('2d')!
  let shapes: Shape[] = [],
    night = false
  return {
    set(data, evening) {
      shapes = data
      night = evening
    },
    draw({ angle, pitch, width, height, size, drag }) {
      const res = Math.min(drag ? 0.9 : 1.6, Math.sqrt((drag ? 170000 : 780000) / (width * height)))
      const W = Math.floor(width * res),
        H = Math.floor(height * res),
        scale = W / size
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W
        canvas.height = H
      }
      const image = ctx.createImageData(W, H),
        pixels = image.data,
        zbuf = new Float32Array(W * H).fill(-500)
      const ca = Math.cos(angle),
        sa = Math.sin(angle),
        cp = Math.cos(pitch),
        sp = Math.sin(pitch)
      const project = (x: number, y: number, z: number) => [
        (x * ca - z * sa) * scale,
        ((x * sa + z * ca) * sp - y * cp) * scale,
        (x * sa + z * ca) * cp + y * sp,
      ]
      for (const s of shapes) {
        const center = project(s.x, s.y - 1.32, s.z)
        center[0] += W / 2
        center[1] += H / 2
        const cx = Math.cos(s.rx),
          sx = Math.sin(s.rx),
          kind = s.kind
        const axes = [project(s.w, 0, 0), project(0, s.h * cx, s.h * sx), project(0, -s.d * sx, s.d * cx)]
        const light = [-0.39, 0.75 * cx + 0.53 * sx, 0.53 * cx - 0.75 * sx]
        const color = parseInt(s.color.slice(1), 16),
          r = color >> 16,
          g = (color >> 8) & 255,
          b = color & 255
        const lit = night && kind !== 'glass' && kind !== 'lamp'
        const paint = (idx: number, f: number) => {
          const i = idx * 4
          pixels[i] = r * f * (lit ? 0.47 : 1.04)
          pixels[i + 1] = g * f * (lit ? 0.54 : 1)
          pixels[i + 2] = b * f * (lit ? 0.73 : 0.95)
          pixels[i + 3] = 255
        }
        if (kind === 'bush') {
          const radius = s.w * scale * 0.51
          for (let y = Math.max(0, Math.floor(center[1] - radius)); y < Math.min(H, center[1] + radius); y++)
            for (
              let x = Math.max(0, Math.floor(center[0] - radius));
              x < Math.min(W, center[0] + radius);
              x++
            ) {
              const u = (x - center[0]) / radius,
                v = (y - center[1]) / radius
              const t = 1 - u * u - v * v,
                idx = y * W + x
              if (t <= 0) continue
              const f = Math.sqrt(t),
                z = center[2] + f * s.w * 0.5
              if (z <= zbuf[idx]) continue
              zbuf[idx] = z
              paint(idx, 0.76 + 0.27 * f - 0.31 * v - 0.23 * u + (0.09 * ((x * y) % 7)) / 7)
            }
          continue
        }
        for (let f = 0; f < 3; f++) {
          const N = axes[f],
            U = axes[(f + 1) % 3],
            V = axes[(f + 2) % 3],
            sign = Math.sign(N[2])
          const det = U[0] * V[1] - U[1] * V[0]
          if (Math.abs(det) < 0.001) continue
          const x0 = center[0] + (sign * N[0]) / 2,
            y0 = center[1] + (sign * N[1]) / 2,
            z0 = center[2] + (sign * N[2]) / 2
          const dx = (Math.abs(U[0]) + Math.abs(V[0])) / 2,
            dy = (Math.abs(U[1]) + Math.abs(V[1])) / 2
          const R = Math.min(W, x0 + dx),
            B = Math.min(H, y0 + dy),
            L = Math.max(0, Math.floor(x0 - dx))
          const k = kind === 'glass' && night ? 1.14 : 0.75 + 0.52 * Math.max(0, light[f] * sign)
          for (let y = Math.max(0, Math.floor(y0 - dy)); y < B; y++)
            for (let x = L; x < R; x++) {
              const u = ((x - x0) * V[1] - (y - y0) * V[0]) / det,
                v = ((y - y0) * U[0] - (x - x0) * U[1]) / det
              if (Math.abs(u) > 0.50001 || Math.abs(v) > 0.50001) continue
              const idx = y * W + x,
                z = z0 + U[2] * u + V[2] * v
              if (z <= zbuf[idx]) continue
              zbuf[idx] = z
              const a = (f === 0 ? v : u) + 0.5,
                t = (f === 0 ? u : v) + 0.5
              const len = f === 0 ? s.d : s.w
              let br = k
              if (kind === 'wood' || kind === 'metal')
                br *= (a * len * 6) % 1 < 0.1 ? 0.63 : 0.96 + 0.055 * Math.cos(39 * len * a)
              if (kind === 'brick' || kind === 'stone') {
                const row = t * s.h * (kind === 'brick' ? 7 : 2.1)
                if (
                  row % 1 < 0.091 ||
                  (a * len * (kind === 'brick' ? 2.6 : 0.8) + Math.floor(row) * 0.5) % 1 < 0.052
                )
                  br *= 1.3
              }
              if (kind === 'glass')
                br =
                  (night ? 1.05 : 0.86) +
                  0.3 * t +
                  0.09 * Math.sin(a * 22) -
                  (t > 0.84 ? 0.29 : 0) -
                  (t < 0.28 ? 0.21 : 0) +
                  (a < 0.08 || a > 0.92 ? 0.18 * Math.cos(200 * a) : 0)
              if (kind === 'grass') {
                const wx = s.x + v * s.w,
                  wz = s.z + u * s.d
                br *=
                  Math.abs(wx - 1.4) < 8.3 && Math.abs(wz + 2.1) < 5.2 ? 0.65 : 0.92 + ((x * y) % 13) / 155
              }
              paint(idx, br)
            }
        }
      }
      ctx.putImageData(image, 0, 0)
    },
    dispose() {},
  }
}
