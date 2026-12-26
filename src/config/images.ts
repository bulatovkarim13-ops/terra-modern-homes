// Файлы хранятся в public/img, у всех есть мобильная версия с суффиксом -s.
export const images = {
  hero: 'panorama',
  panoramas: { panorama: 'panorama', nord: 'nord-wide', kontur: 'kontur-wide' } as Record<string, string>,
  studio: 'studio',
  detail: 'detail',
  stages: ['base', 'blocks', 'frame'],
  outdoor: [
    'panorama',
    'nord',
    'light',
    'kontur',
    'alps',
    'steppe',
    'fjord',
    'lake',
    'autumn',
    'atrium',
    'garden',
    'ridge',
  ],
  indoor: Array.from({ length: 12 }, (_, i) => 'inside' + (i + 1)),
}
export const src = (key: string, small = false) => '/img/' + key + (small ? '-s' : '') + '.webp'
