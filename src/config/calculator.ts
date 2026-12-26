export const steps = [
  'Тип дома',
  'Площадь',
  'Этажность',
  'Технология строительства',
  'Фундамент',
  'Комплектация',
  'Дополнительные услуги',
  'Итоговая стоимость',
]
export const purposes = ['Для постоянной жизни', 'Для летнего отдыха', 'Гостевой дом']
export const technologies = ['Газобетон', 'Деревянный каркас', 'Кирпич', 'Клеёный брус']
export const bases = ['Монолитная плита', 'Свайно-ростверковый', 'Ленточный']
export const extraNames = ['Терраса 24 м²', 'Навес для двух машин', 'Ландшафтный проект', 'Дизайн интерьера']
export const facades = ['Дерево', 'Штукатурка', 'Клинкер']
export const roofs = ['Плоская', 'Двускатная']
export const tints = [
  ['Мёд', '#b27643'],
  ['Дымчатый', '#68675d'],
  ['Графит', '#34383a'],
  ['Песок', '#e8d4af'],
  ['Шалфей', '#798171'],
]
export const limits = { min: 60, max: 400 }
export type Options = {
  use: number
  area: number
  floors: number
  tech: number
  base: number
  pack: number
  extras: number[]
  wall: number
  roof: number
  tint: number
}
export const defaults: Options = {
  use: 0,
  area: 150,
  floors: 1,
  tech: 0,
  base: 0,
  pack: 0,
  extras: [],
  wall: 0,
  roof: 0,
  tint: 0,
}
