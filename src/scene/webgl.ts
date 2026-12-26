import * as T from 'three'
import type { Engine } from './viewer'
import type { Shape } from './architecture'

// Локальные бесшовные образцы материалов и отражение леса на стекле.
function texture(kind: string, night: boolean) {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 512
  const ctx = tile.getContext('2d')!
  let n = 17
  const rand = () => {
    n = (n * 16807) % 2147483647
    return n / 2147483647
  }
  ctx.fillStyle = '#fcfcfc'
  ctx.fillRect(0, 0, 512, 512)
  if (kind === 'glass') {
    const g = ctx.createLinearGradient(0, 0, 0, 512)
    const colors = night
      ? ['#423827', '#e8a558', '#ffcb80', '#7b5732']
      : ['#849696', '#c0c8be', '#526062', '#34403a']
    colors.forEach((c, i) => g.addColorStop([0, 0.33, 0.62, 1][i], c))
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 86; i++) {
      const x = rand() * 512,
        h = 150 + rand() * 260
      ctx.fillStyle = 'rgba(19,29,24,' + rand() * (night ? 0.11 : 0.32) + ')'
      ctx.beginPath()
      ctx.moveTo(x, 512 - h)
      ctx.lineTo(x - 11, 410)
      ctx.lineTo(x + 12, 410)
      ctx.fill()
      ctx.fillRect(x, 370, 2, 150)
    }
    for (let j = 0; j < 108; j++) {
      const x = j * 4.76
      if (x < 67 || x > 445 || (night && x > 230 && x < 257)) {
        ctx.fillStyle = 'rgba(255,230,186,' + (0.12 + rand() * 0.38) + ')'
        ctx.fillRect(x, 6, 5, 499)
      }
    }
    const shade = ctx.createLinearGradient(0, 0, 0, 200)
    shade.addColorStop(0, '#0c100bbd')
    shade.addColorStop(1, '#15170800')
    ctx.fillStyle = shade
    ctx.fillRect(0, 0, 512, 200)
  } else {
    for (let i = 0; i < 22000; i++) {
      ctx.fillStyle = 'rgba(52,38,26,' + rand() * (kind === 'grass' ? 0.27 : 0.12) + ')'
      ctx.fillRect(rand() * 512, rand() * 512, kind === 'wood' ? 1 : 2, kind === 'wood' ? rand() * 24 : 3)
    }
    if (kind === 'wood' || kind === 'metal')
      for (let i = 0; i < 512; i += kind === 'wood' ? 16 : 32) {
        ctx.fillStyle = 'rgba(31,25,17,' + rand() * 0.18 + ')'
        ctx.fillRect(i, 0, 16, 512)
        ctx.fillStyle = '#211a1577'
        ctx.fillRect(i, 0, 1.7, 512)
      }
    if (kind === 'brick' || kind === 'stone') {
      const d = kind === 'brick' ? 16 : 64
      for (let i = 0; i < 512; i += d)
        for (let j = -2 * d; j < 512; j += 4 * d) {
          const x = j + ((i / d) % 2) * 2 * d
          ctx.fillStyle = 'rgba(52,38,26,' + rand() * 0.22 + ')'
          ctx.fillRect(x, i, 4 * d, d)
          ctx.strokeStyle = '#faf7ed'
          ctx.lineWidth = 1.7
          ctx.strokeRect(x, i, 4 * d, d)
        }
    }
  }
  const map = new T.CanvasTexture(tile)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  map.wrapS = map.wrapT = T.RepeatWrapping
  return map
}

export function webgl(canvas: HTMLCanvasElement, context: WebGL2RenderingContext): Engine {
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 160)
  const sky = new T.HemisphereLight(0xfffaf0, 0xaaa293, 1.69)
  const sun = new T.DirectionalLight(0xffebc5, 2.1)
  sun.position.set(-9, 17, 13)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 0.3, far: 61 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.normalBias = 0.024
  sun.shadow.bias = -0.00035
  const fill = new T.DirectionalLight(0xcbd9ff, 0.52)
  fill.position.set(7, 9, -6)
  const glow = [-3.5, 4.7].map((x) => {
    const lamp = new T.PointLight(0xffaa4d, 0, 6, 1.8)
    lamp.position.set(x, 2.65, 5.3)
    scene.add(lamp)
    return lamp
  })
  const shadows = new T.Mesh(new T.PlaneGeometry(90, 90), new T.ShadowMaterial({ opacity: 0.135 }))
  shadows.rotation.x = -Math.PI / 2
  shadows.position.y = -0.625
  shadows.receiveShadow = true
  scene.add(sky, sun, fill, shadows)
  const cube = new T.BoxGeometry(1, 1, 1),
    tree = new T.DodecahedronGeometry(0.55, 1)
  let parts: T.InstancedMesh[] = []
  const maps = new Map<string, T.CanvasTexture>()
  function clear() {
    for (const mesh of parts) {
      scene.remove(mesh)
      mesh.dispose()
      ;(mesh.material as T.Material).dispose()
    }
    parts = []
  }
  let w = 0,
    h = 0,
    moving = false
  return {
    set(items, night) {
      clear()
      sky.intensity = night ? 0.61 : 1.57
      sky.color.set(night ? 0xb8cbff : 0xfffaf0)
      sun.color.set(night ? 0x9bbaff : 0xffedce)
      sun.intensity = night ? 0.62 : 2.14
      fill.intensity = night ? 0.27 : 0.52
      glow.forEach((l) => (l.intensity = night ? 5.2 : 0))
      const groups = new Map<string, Shape[]>()
      for (const s of items) {
        const k = s.kind + s.color
        if (!groups.has(k)) groups.set(k, [])
        groups.get(k)!.push(s)
      }
      for (const batch of groups.values()) {
        const { kind, color } = batch[0]
        const isGlass = kind === 'glass',
          lamp = kind === 'lamp',
          bush = kind === 'bush'
        const key = kind + (isGlass && night ? 'PM' : '')
        if (kind && !bush && !lamp && !maps.has(key)) maps.set(key, texture(kind, night))
        const mat = new T.MeshStandardMaterial({
          color: isGlass ? '#ffffff' : color,
          roughness: isGlass ? 0.18 : 0.79,
          metalness: isGlass ? 0.19 : 0.03,
          flatShading: bush,
          map: maps.get(key) || null,
          emissive: lamp ? color : isGlass ? '#ffffff' : '#000000',
          emissiveIntensity: lamp ? (night ? 1.8 : 0.1) : isGlass ? (night ? 0.96 : 0.18) : 0,
          emissiveMap: isGlass ? maps.get(key)! : null,
        })
        const mesh = new T.InstancedMesh(bush ? tree : cube, mat, batch.length)
        batch.forEach((s, i) => {
          const obj = new T.Object3D()
          obj.position.set(s.x, s.y, s.z)
          obj.scale.set(s.w, s.h, s.d)
          obj.rotation.set(s.rx, bush ? i * 0.7 : 0, s.rz)
          obj.updateMatrix()
          mesh.setMatrixAt(i, obj.matrix)
        })
        mesh.castShadow = !lamp
        mesh.receiveShadow = true
        parts.push(mesh)
        scene.add(mesh)
      }
      renderer.shadowMap.needsUpdate = true
    },
    draw({ angle, pitch, width, height, size, drag }) {
      if (w !== width || h !== height || moving !== drag) {
        w = width
        h = height
        moving = drag
        renderer.setPixelRatio(
          Math.min(devicePixelRatio, drag ? 1 : 1.7, Math.sqrt((drag ? 315000 : 1600000) / (w * h))),
        )
        renderer.setSize(w, h, false)
      }
      const r = 48 * Math.cos(pitch)
      cam.position.set(r * Math.sin(angle), 1.32 + 48 * Math.sin(pitch), r * Math.cos(angle))
      cam.lookAt(0, 1.32, 0)
      cam.left = -(cam.right = size / 2)
      cam.bottom = -(cam.top = (size * h) / w / 2)
      cam.updateProjectionMatrix()
      renderer.render(scene, cam)
    },
    dispose() {
      clear()
      cube.dispose()
      tree.dispose()
      sun.shadow.dispose()
      shadows.geometry.dispose()
      shadows.material.dispose()
      maps.forEach((m) => m.dispose())
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
