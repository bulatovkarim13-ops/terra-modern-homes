import { type House, findHome } from './config/catalog.ts'
import {
  type Options,
  defaults,
  limits,
  bases,
  purposes,
  technologies,
  extraNames,
  facades,
  roofs,
  tints,
} from './config/calculator.ts'
import { rates } from './config/prices.ts'
import { packages } from './config/packages.ts'

export const money = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽'
export const prep = (h: House, pack = 0): Options => ({
  ...defaults,
  area: h.area,
  tech: h.tech,
  floors: h.floors,
  pack,
})
export const cost = (h: House, pack = 0) => quote(prep(h, pack)).total
export const floorLabel = (n: number) => (n === 1 ? '1 этаж' : '2 этажа')
export const bedsLabel = (n: number) => n + ' ' + (n === 1 ? 'спальня' : n < 5 ? 'спальни' : 'спален')
export function quote(o: Options) {
  const a = o.area,
    foot = Math.ceil(a / o.floors)
  const rows: [string, number, string][] = []
  const add = (label: string, count: number, rate: number) =>
    rows.push([label, count * rate, count + ' м² × ' + money(rate)])
  add('Коробка · ' + technologies[o.tech], a, rates.walls[o.tech])
  add(purposes[o.use], a, rates.use[o.use])
  add(bases[o.base], foot, rates.foundation[o.base])
  if (o.floors > 1) add('Перекрытие и лестница', a, rates.second)
  add(packages[o.pack].name, a, rates.packages[o.pack])
  if (o.wall) add('Фасад · ' + facades[o.wall], a, rates.cladding[o.wall])
  if (o.roof) add('Кровля · ' + roofs[o.roof], foot, rates.roof[o.roof])
  for (const id of o.extras) rows.push([extraNames[id], rates.extras[id], 'За весь объект'])
  return { rows, total: rows.reduce((sum, row) => sum + row[1], 0) }
}
export function calcLink(h?: House, o?: Options, summary = false) {
  const p = new URLSearchParams()
  if (h) p.set('project', h.id)
  if (o) for (const [key, value] of Object.entries(o)) p.set(key, String(value))
  if (summary) p.set('summary', '1')
  return '/calculator/' + (p.size ? '?' + p.toString() : '')
}
export function readOptions(search: string) {
  const p = new URLSearchParams(search)
  const h = findHome(p.get('project') || '')
  const o = h ? prep(h) : { ...defaults }
  const bounds = {
    use: purposes.length,
    tech: technologies.length,
    base: bases.length,
    pack: packages.length,
    wall: facades.length,
    roof: roofs.length,
    tint: tints.length,
    floors: 3,
    area: limits.max + 1,
  }
  for (const [k, n] of Object.entries(bounds)) {
    const key = k as keyof typeof bounds
    const value = Number(p.get(k))
    if (
      p.has(k) &&
      Number.isInteger(value) &&
      value >= (k === 'area' ? limits.min : k === 'floors' ? 1 : 0) &&
      value < n
    )
      o[key] = value
  }
  o.extras = Array.from(
    new Set(
      (p.get('extras') || '')
        .split(',')
        .filter((v) => /^\d+$/.test(v))
        .map(Number)
        .filter((v) => v < extraNames.length),
    ),
  )
  return { h, o, summary: p.get('summary') === '1' }
}
export const toggle = (ids: number[], id: number) =>
  ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id]
