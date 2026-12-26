import { tints, type Options } from '../config/calculator'
export type Shape = {
  x: number
  y: number
  z: number
  w: number
  h: number
  d: number
  color: string
  kind: string
  rx: number
  rz: number
}
export function architecture(o: Options, night: boolean, light: boolean) {
  const scene: Shape[] = []
  let seed = 34
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const box = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
    kind = '',
    rx = 0,
    rz = 0,
  ) => scene.push({ x, y, z, w, h, d, color, kind, rx, rz })
  const frame = '#282b29',
    roof = '#414440',
    concrete = '#bab5a7',
    cedar = '#b68855',
    stone = '#d2c5ac'
  const finish = tints[o.tint][1],
    surface = ['wood', 'plaster', 'brick'][o.wall]
  const lawn = '#888f64',
    deep = '#596346',
    warm = night ? '#ffbf6f' : '#ffe3af'
  const glass = night ? '#e7a65e' : '#587071'
  // Основание макета и открытые площадки
  box(0, -0.34, 0, 22.5, 0.54, 17.8, '#6b675b')
  box(0, -0.09, 0, 22.55, 0.14, 17.85, lawn, 'grass')
  box(0, 0.17, 0, 15.96, 0.4, 9.36, concrete)
  box(0, 1.94, 0, 15.6, 3.12, 9.1, finish, surface)
  box(0, 0.45, 0, 15.81, 0.16, 9.22, frame)
  // Окна с теневым зазором, откосами, импостами и отливом
  function windowWall(x: number, z: number, w: number, count: number, side = false) {
    const s = side ? Math.sign(x) : Math.sign(z)
    const place = (
      position: number,
      level: number,
      offset: number,
      width: number,
      height: number,
      depth: number,
      c: string,
      k = '',
    ) =>
      side
        ? box(x + s * offset, level, z + position, depth, height, width, c, k)
        : box(x + position, level, z + s * offset, width, height, depth, c, k)
    place(0, 1.99, 0.026, w + 0.13, 2.98, 0.1, frame)
    place(0, 1.99, 0.09, w, 2.84, 0.05, glass, 'glass')
    for (let i = 0; i <= count; i++) place((i * w) / count - w / 2, 1.99, 0.13, 0.079, 2.93, 0.19, frame)
    for (const y of [0.57, 3.41]) place(0, y, 0.13, w + 0.1, 0.085, 0.19, frame)
    place(0, 0.505, 0.12, w + 0.22, 0.05, 0.36, concrete)
  }
  windowWall(-3.04, 4.55, 7.78, 5)
  windowWall(5.72, 4.55, 2.65, 2)
  windowWall(7.8, -1.54, 3.85, 3, true)
  windowWall(-7.8, 2.05, 3.94, 3, true)
  for (const x of [-5.55, -1.95, 1.9, 5.5]) windowWall(x, -4.55, 2.33, 2)
  // Портал и вход
  box(2.7, 1.95, 4.62, 1.9, 3, 0.18, frame)
  box(2.45, 1.97, 4.74, 1.18, 2.84, 0.09, '#534033', 'wood')
  box(3.34, 1.96, 4.735, 0.43, 2.79, 0.054, glass, 'glass')
  box(2.89, 1.83, 4.83, 0.055, 1.28, 0.05, '#bfa375')
  for (const x of [1.28, 4.04, -7.35, 7.42]) {
    box(x, 2.02, 4.64, 0.145, 0.38, 0.16, frame)
    box(x, 2.02, 4.733, 0.086, 0.27, 0.024, warm, 'lamp')
  }
  for (let i = 0; i < 4; i++) box(2.66, 0.45 - i * 0.13, 4.99 + i * 0.52, 2.58, 0.15, 0.54, stone)
  for (let i = 0; i < 3; i++) box(2.66, 0.012, 7.02 + i * 0.75, 2.3, 0.09, 0.64, concrete)
  // Глубокие карнизы, деревянный софит и парапет
  box(0, 3.55, 0.22, 16.62, 0.13, 10.45, frame)
  box(0, 3.49, 0.34, 16.79, 0.08, 10.71, cedar, 'wood')
  if (!o.roof) {
    box(0, 3.76, 0.34, 16.94, 0.46, 10.82, frame)
    box(0, 4, 0.34, 16.99, 0.066, 10.88, roof)
    box(0, 4.036, 0.34, 16.75, 0.016, 10.65, '#696a61', 'metal')
  } else {
    const angle = Math.atan2(2.1, 5.55)
    for (const s of [-1, 1]) {
      box(0, 4.63, s * 2.775, 17, 0.24, 5.99, frame, 'metal', s * angle)
      for (let i = -8; i <= 8; i++) box(i, 4.775, s * 2.775, 0.037, 0.06, 5.95, roof, '', s * angle)
    }
    const n = light ? 22 : 50
    for (let j = 0; j < n; j++) {
      const y = 3.58 + (j * 2) / n
      box(0, y, 0, 15.61, 2 / n + 0.012, ((n - j) * 10.6) / n, finish, surface)
    }
  }
  box(-6.75, 2.58, -1.44, 1.47, o.roof ? 6.08 : 4.72, 1.25, stone, 'stone')
  box(-6.75, o.roof ? 5.71 : 4.98, -1.44, 1.57, 0.14, 1.35, frame)
  for (const x of [-7.61, 7.61]) box(x, 1.94, 5.25, 0.13, 3.26, 0.13, frame)
  for (let i = 0; i < 10; i++) box(-7.1 + i * 1.58, 3.438, 5.23, 0.115, 0.035, 0.115, warm, 'lamp')
  // Настил 9,6 × 2,5 и уличная мебель
  if (o.extras.includes(0)) {
    box(-3.41, 0.21, 5.88, 9.6, 0.38, 2.5, '#806041')
    for (let i = 0; i < 14; i++)
      box(-3.41, 0.439, 4.72 + i * 0.178, 9.6, 0.085, 0.165, i % 3 ? '#ab7a50' : '#bb8d62', 'wood')
    box(-3.41, 0.23, 7.37, 9.66, 0.17, 0.52, cedar)
    box(-3.41, 0.087, 7.78, 9.74, 0.12, 0.37, concrete)
    box(-5.22, 0.65, 5.79, 3.19, 0.23, 0.95, frame)
    for (let i = 0; i < 3; i++) {
      box(-6.23 + i, 0.875, 5.78, 0.965, 0.25, 0.92, '#e4dfcf')
      box(-6.23 + i, 1.14, 5.405, 0.966, 0.6, 0.19, '#e8e3d6', '', -0.09)
    }
    box(-5.23, 0.748, 6.71, 1.63, 0.108, 0.55, '#8b7964')
    for (const x of [-5.76, -4.7]) box(x, 0.61, 6.71, 0.12, 0.28, 0.48, frame)
    for (const x of [-1.65, -0.38]) {
      box(x, 0.64, 5.99, 0.87, 0.25, 1.35, frame)
      box(x, 0.83, 5.99, 0.91, 0.16, 1.34, stone)
      box(x, 1.02, 5.41, 0.91, 0.54, 0.18, stone, '', -0.27)
    }
  }
  const leaf = ['#516345', '#64794c', '#859452', '#7e8851', '#485b42']
  function bush(x: number, y: number, z: number, r: number, col: string) {
    box(x, y, z, r * 1.24, r, r * 1.17, col, 'bush')
  }
  // Деревья и подлесок по краям макета
  for (const [x, z, h] of [
    [-9.6, -5.7, 6.6],
    [-9.55, 1.92, 4.7],
    [8.9, -6.25, 6],
    [10, -4, 4.45],
    [-6.7, -7.45, 4.2],
  ]) {
    box(x, h * 0.38, z, 0.18, h * 0.83, 0.18, '#64523b')
    for (let j = 0; j < (light ? 5 : 14); j++) {
      const a = rand() * 6.28,
        r = rand() * 1.17
      bush(
        x + Math.cos(a) * r,
        h * (0.62 + rand() * 0.3),
        z + Math.sin(a) * r,
        0.91 + rand() * 1.46,
        leaf[Math.floor(rand() * 5)],
      )
    }
  }
  for (let i = 0; i < (light ? 38 : 90); i++) {
    const s = rand() > 0.5 ? 1 : -1
    const x = rand() > 0.4 ? s * (8.4 + rand() * 1.88) : s * (4.77 + rand() * 5.18)
    const z = Math.abs(x) > 8.4 ? -6.8 + rand() * 13.3 : -(5.8 + rand() * 2.15)
    const r = 0.39 + rand() * 1.05
    bush(x, r * 0.32, z, r, leaf[i % 5])
  }
  for (let i = 0; i < (light ? 10 : 27); i++) {
    const r = 0.33 + rand() * 0.82
    bush(4.67 + rand() * 4.34, r * 0.33, 5.42 + rand() * 1.94, r, leaf[i % 5])
  }
  return scene
}
