import { useState } from 'react'
import { ChevronDown, ChartNoAxesColumn, SlidersHorizontal, RotateCcw, X, Heart } from 'lucide-react'
import { homes, type House, housePath, findHome } from '../config/catalog'
import { technologies } from '../config/calculator'
import { packages } from '../config/packages'
import { cost, money } from '../pricing'
import { Card, PageTitle, Photo, useSite } from '../ui'
const fields = [
  ['Площадь', 'До 100 м²', '100–149 м²', '150–199 м²', 'От 200 м²'],
  ['Стоимость', 'До 5 млн ₽', '5–8 млн ₽', '8–12 млн ₽', 'От 12 млн ₽'],
  ['Этажность', '1 этаж', '2 этажа'],
  ['Технология', ...technologies],
  ['Спальни', '1 спальня', '2 спальни', '3 спальни', '4 спальни', '5 спален'],
]
const sorting = ['По умолчанию', 'Сначала дешевле', 'Сначала дороже', 'Сначала меньше', 'Сначала просторнее']
const matches = [
  (h: House) => (h.area < 100 ? 1 : h.area < 150 ? 2 : h.area < 200 ? 3 : 4),
  (h: House) => (cost(h) < 5e6 ? 1 : cost(h) < 8e6 ? 2 : cost(h) < 12e6 ? 3 : 4),
  (h: House) => h.floors,
  (h: House) => h.tech + 1,
  (h: House) => h.beds,
]
function Select({
  list,
  value,
  set,
  label,
}: {
  list: string[]
  value: number
  set: (id: number) => void
  label: string
}) {
  return (
    <label className={'select ' + (value ? 'chosen' : '')}>
      <select value={value} aria-label={label} onChange={(e) => set(Number(e.target.value))}>
        {list.map((t, i) => (
          <option value={i} key={t}>
            {t}
          </option>
        ))}
      </select>
      <ChevronDown size={16} />
    </label>
  )
}
export function Catalog({ search }: { search: string }) {
  const { lists } = useSite()
  const fresh = [0, 0, 0, 0, 0]
  const [filters, setFilters] = useState(() => {
    const t = new URLSearchParams(search).get('tech')
    return t !== null && technologies[+t] ? [0, 0, 0, +t + 1, 0] : fresh
  })
  const [sort, order] = useState(0)
  const [open, show] = useState(false)
  const active = filters.filter(Boolean).length
  const items = homes
    .filter((h) => filters.every((f, i) => !f || f === matches[i](h)))
    .sort((a, b) => [0, cost(a) - cost(b), cost(b) - cost(a), a.area - b.area, b.area - a.area][sort])
  const reset = () => {
    setFilters(fresh)
    order(0)
  }
  return (
    <div className="wrap bottom-pad catalog">
      <PageTitle label="Каталог" title="Проекты домов">
        <div className="selections">
          <a href="/favorites/">
            <Heart /> Избранное · {lists.favorites.length}
          </a>
          <a href="/compare/">
            <ChartNoAxesColumn /> Сравнить · {lists.compare.length}
          </a>
        </div>
      </PageTitle>
      <button className="btn outline filter-show" onClick={() => show(!open)} aria-expanded={open}>
        <SlidersHorizontal size={17} />
        Фильтры{active > 0 ? ' · ' + active : ''}
      </button>
      <div className={'filters ' + (open ? 'open' : '')}>
        {fields.map((field, i) => (
          <Select
            key={i}
            label={field[0]}
            list={field}
            value={filters[i]}
            set={(v) => setFilters(filters.map((f, j) => (j === i ? v : f)))}
          />
        ))}
        <button className="under reset" onClick={reset}>
          <RotateCcw size={15} />
          Сбросить
        </button>
      </div>
      <div className="result-row">
        <span aria-live="polite">Найдено · {items.length}</span>
        <Select list={sorting} label="Сортировка" value={sort} set={order} />
      </div>
      {items.length ? (
        <div className="cards" key={filters.join('-') + sort}>
          {items.map((h, i) => (
            <Card h={h} key={h.id} fast={i < 3} />
          ))}
        </div>
      ) : (
        <Empty
          title="Таких проектов пока нет"
          text="Попробуйте другие параметры или посмотрите всю коллекцию."
        >
          <button className="btn primary" onClick={reset}>
            Сбросить фильтры
          </button>
        </Empty>
      )}
    </div>
  )
}
function Empty({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="empty">
      <h2>{title}</h2>
      <p>{text}</p>
      {children || (
        <a href="/projects/" className="btn primary">
          Перейти в каталог
        </a>
      )}
    </div>
  )
}
export function Saved({ compare = false }: { compare?: boolean }) {
  const { lists, toggle } = useSite()
  const selection = (compare ? lists.compare : lists.favorites).map((id) => findHome(id)!).filter(Boolean)
  const [pack, setPack] = useState(0)
  const rows: [string, (h: House) => string | number][] = [
    ['Стоимость', (h) => money(cost(h, pack))],
    ['Площадь', (h) => h.area + ' м²'],
    ['Этажей', (h) => h.floors],
    ['Комнат', (h) => h.beds + 1],
    ['Спален', (h) => h.beds],
    ['Стиль', (h) => h.style],
    ['Материал стен', (h) => technologies[h.tech]],
    ['Комплектация', () => packages[pack].name],
    ['Срок строительства', (h) => h.months + ' мес.'],
  ]
  return (
    <div className="wrap bottom-pad">
      <PageTitle label="Мой выбор" title={compare ? 'Сравнение проектов' : 'Избранное'}>
        {selection.length > 0 && (
          <a href={compare ? '/projects/' : '/compare/'} className="btn outline">
            {compare ? 'К проектам' : 'Сравнить · ' + lists.compare.length}
          </a>
        )}
      </PageTitle>
      {!selection.length ? (
        <Empty
          title={compare ? 'Выберите до трёх домов' : 'Сохраните понравившиеся дома'}
          text={
            compare
              ? 'Нажмите на значок с тремя столбцами у проекта в каталоге.'
              : 'Нажмите на сердце рядом с домом в каталоге.'
          }
        />
      ) : compare ? (
        <>
          <div className="tabs">
            {packages.map((p, i) => (
              <button key={i} aria-pressed={pack === i} onClick={() => setPack(i)}>
                {p.name}
              </button>
            ))}
          </div>
          <div className="comparison" style={{ '--count': selection.length } as React.CSSProperties}>
            <div className="compare-row compare-head">
              <span>Параметры</span>
              {selection.map((h) => (
                <div key={h.id}>
                  <a href={housePath(h)}>
                    <Photo fast name={h.photos[0]} alt={h.name} small />
                    <h3>{h.name}</h3>
                  </a>
                  <button
                    className="icon"
                    aria-label={'Удалить ' + h.name}
                    onClick={() => toggle('compare', h.id)}
                  >
                    <X size={18} />
                  </button>
                </div>
              ))}
            </div>
            {rows.map(([name, value]) => (
              <div className="compare-row" key={name}>
                <span>{name}</span>
                {selection.map((h) => (
                  <span key={h.id}>{value(h)}</span>
                ))}
              </div>
            ))}
          </div>
          <p className="fine">
            Комнаты включают спальни и кухню-гостиную. Срок указан для тёплого контура. Выбор комплектации
            меняет стоимость всех домов в таблице.
          </p>
        </>
      ) : (
        <div className="cards">
          {selection.map((h) => (
            <Card key={h.id} h={h} />
          ))}
        </div>
      )}
    </div>
  )
}
