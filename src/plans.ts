import type { House } from './config/catalog.ts'
export function plan(h: House, floor: number) {
  const two = h.floors === 2
  const first = two ? Math.round(h.area * h.ratio) : h.area
  const total = floor === 1 ? first : h.area - first
  const beds = two ? (floor === 1 ? 1 : h.beds - 1) : h.beds
  const depth = two ? (floor === 1 ? 37 : 50) : Math.round(100 * h.ratio)
  const top: [string, number][] = Array.from({ length: beds }, (_, i) => [
    'Спальня ' + (i + floor),
    i === 0 ? 1.13 : 1,
  ])
  if (two && floor === 1) top.push(['Ванная', 0.62], ['Гардероб', 0.6], ['Техзона', 0.63])
  if (!two && beds < 4) top.push(['Ванная', 0.63])
  const lower: [string, number][] = two
    ? [
        [floor === 1 ? 'Кухня-гостиная' : 'Холл', 58],
        ['Лестница', 17],
        [floor === 1 ? 'Прихожая' : 'Ванная', 25],
      ]
    : [
        ['Кухня-гостиная', h.area < 100 ? 57 : 61],
        ['Прихожая', 21],
        [beds === 4 ? 'Ванная' : 'Техзона', h.area < 100 ? 22 : 18],
      ]
  const rooms: { name: string; area: number; x: number; y: number; w: number; h: number }[] = []
  let cumulative = 0
  function row(list: [string, number][], y: number, height: number) {
    const sum = list.reduce((acc, p) => acc + p[1], 0)
    let start = 0
    list.forEach(([name, units], i) => {
      const w = i === list.length - 1 ? 720 - start : Math.round((720 * units) / sum)
      const previous = Math.round(cumulative)
      cumulative += (((total * height) / 100) * w) / 720
      rooms.push({ name, area: Math.round(cumulative) - previous, x: start, y: y * 4, w, h: height * 4 })
      start += w
    })
  }
  row(top, 0, depth)
  row([['Галерея', 1]], depth, 13)
  row(lower, depth + 13, 87 - depth)
  return { rooms, total }
}
