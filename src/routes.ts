import { brand } from './config/brand'
import { homes, housePath } from './config/catalog'
import { images } from './config/images'
type PageInfo = [string, string, string?, boolean?]
export const pages: Record<string, PageInfo> = {
  '/': [
    brand.title,
    'Загородные дома в Татарстане. Архитектура, проекты с поэтажными планировками, выбор материалов в 3D и расчёт стоимости строительства.',
    images.hero,
  ],
  '/projects/': [
    'Проекты домов',
    'Выберите загородный дом по цене, площади, этажности, материалам и числу спален. Планировки и варианты комплектации.',
    images.outdoor[1],
  ],
  '/favorites/': ['Избранное', 'Сохранённые проекты домов.', undefined, true],
  '/compare/': [
    'Сравнение проектов',
    'Сопоставьте характеристики и стоимость выбранных домов.',
    undefined,
    true,
  ],
  '/configurator/': [
    '3D-конфигуратор дома',
    'Посмотрите дом в трёх измерениях. Выберите фасад, кровлю, террасу, освещение и комплектацию.',
    images.outdoor[3],
  ],
  '/calculator/': [
    'Калькулятор строительства',
    'Рассчитайте примерную стоимость строительства по площади, этажности, материалам, фундаменту и комплектации.',
  ],
  '/construction/': [
    'Строительство домов',
    'Сравните строительные технологии и варианты комплектации. Изучите этапы работы от участка до приёмки.',
    images.stages[2],
  ],
  '/portfolio/': [
    'Портфолио',
    'Демонстрационная галерея загородных домов, интерьеров и этапов строительства.',
    images.detail,
  ],
  '/about/': [
    'О компании',
    'Как архитекторы и строители работают над загородным домом. Индивидуальное проектирование и состав документации.',
    images.studio,
  ],
  '/contacts/': [
    'Контакты',
    'Архитектурная студия в Казани. Демонстрационные контакты и форма обращения.',
    images.detail,
  ],
  ...Object.fromEntries(
    homes.map((h) => [
      housePath(h),
      ['Дом «' + h.name + '», ' + h.area + ' м²', h.description, h.photos[0]] as PageInfo,
    ]),
  ),
}
export const unknown: PageInfo = [
  'Страница не найдена',
  'Вернитесь к проектам загородных домов.',
  undefined,
  true,
]
export const norm = (path: string) => path.replace(/index\.html$/, '').replace(/\/*$/, '/')
export const pageTitle = (path: string) => (pages[path] || unknown)[0] + ' — ' + brand.name
