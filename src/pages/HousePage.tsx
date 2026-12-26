import { useState } from 'react'
import { Calculator, Check, ChevronRight } from 'lucide-react'
import { type House, homes, model } from '../config/catalog'
import { images } from '../config/images'
import { packages } from '../config/packages'
import { technologies } from '../config/calculator'
import { cost, money, calcLink, prep } from '../pricing'
import { Gallery, Card, Actions, ModelLink } from '../ui'
import { plan } from '../plans'
function Plan({ h }: { h: House }) {
  const [floor, set] = useState(1)
  const { rooms, total } = plan(h, floor)
  return (
    <section className="plan-block split block">
      <div>
        <div className="eyebrow">Планировка</div>
        <h2>{total} м²</h2>
        <div className="tabs">
          {Array.from({ length: h.floors }, (_, i) => (
            <button key={i} aria-pressed={i + 1 === floor} onClick={() => set(i + 1)}>
              {i + 1} этаж
            </button>
          ))}
        </div>
        <dl className="specs">
          {rooms.map((r) => (
            <div key={r.name}>
              <dt>{r.name}</dt>
              <dd>{r.area} м²</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="diagram">
        <svg role="img" aria-label={'Схема дома «' + h.name + '», этаж ' + floor} viewBox="-18 -18 756 440">
          {rooms.map((r, i) => {
            const hall = r.name === 'Галерея',
              door = r.y === 0 ? r.h : 0,
              sign = r.y === 0 ? -1 : 1
            return (
              <g key={i} transform={'translate(' + r.x + ' ' + r.y + ')'}>
                <rect
                  width={r.w}
                  height={r.h}
                  fill={hall ? '#e5e4d8' : '#f9f7f0'}
                  stroke="#43483f"
                  strokeWidth="4"
                />
                {r.name === 'Лестница' &&
                  Array.from({ length: 11 }, (_, j) => (
                    <path
                      key={j}
                      d={'M 3 ' + ((j + 1) * r.h) / 12 + ' h ' + (r.w - 6)}
                      stroke="#d6d3c7"
                      strokeWidth="1.8"
                    />
                  ))}
                {r.name.startsWith('Спальня') && (
                  <g stroke="#c5c3b7" fill="#e6e3d7">
                    <rect x="9" y="9" width="56" height="48" rx="2" />
                    <rect x="12" y="13" width="12" height="18" rx="3" />
                    <rect x="12" y="34" width="12" height="18" rx="3" />
                  </g>
                )}
                {r.name === 'Кухня-гостиная' && (
                  <g stroke="#c5c3b7" fill="#e6e3d7">
                    <path d={'M10 8h110v20H27v54H10Z'} />
                    <rect x={r.w - 94} y={r.h - 48} width="80" height="33" rx="8" />
                    <circle cx="84" cy={r.h - 44} r="28" />
                  </g>
                )}
                <text
                  textAnchor="middle"
                  x={r.w / 2}
                  y={r.h / 2 + (hall ? 6 : 0)}
                  fontSize={r.w < 145 ? 15 : 18}
                  fontWeight="600"
                  fill="#343831"
                >
                  {r.name}
                </text>
                {!hall && (
                  <>
                    <text textAnchor="middle" x={r.w / 2} y={r.h / 2 + 22} fontSize="15" fill="#5c6356">
                      {r.area} м²
                    </text>
                    <path d={'M' + (r.w - 48) + ' ' + door + 'h33'} stroke="#f9f7f0" strokeWidth="5" />
                    <path
                      d={
                        'M' +
                        (r.w - 15) +
                        ' ' +
                        door +
                        'v' +
                        sign * 33 +
                        ' a33 33 0 0 ' +
                        (sign > 0 ? 1 : 0) +
                        ' -33 ' +
                        -sign * 33
                      }
                      fill="none"
                      stroke="#848a7c"
                      strokeWidth="1.5"
                    />
                  </>
                )}
              </g>
            )
          })}
          <rect fill="none" width="720" height="400" stroke="#30362d" strokeWidth="9" />
          {rooms
            .filter(
              (r) =>
                r.name.startsWith('Спальня') ||
                r.name === 'Кухня-гостиная' ||
                r.name === 'Холл' ||
                r.name === 'Прихожая',
            )
            .map((r) => (
              <path
                key={r.name}
                d={'M' + (r.x + r.w * 0.27) + ' ' + (r.y === 0 ? 0 : 400) + 'h' + r.w * 0.46}
                stroke="#f9f7f0"
                strokeWidth="6"
              />
            ))}
        </svg>
        <p className="fine">Эскиз зонирования · Без масштаба</p>
      </div>
    </section>
  )
}
export function HousePage({ h }: { h: House }) {
  const [pack, choose] = useState(0)
  const photos = h.photos.map((image, i) => ({ image, caption: h.name + ' · ' + (i ? 'Интерьер' : 'Фасад') }))
  const panoramic = images.panoramas[h.id]
  if (panoramic && panoramic !== h.photos[0])
    photos.push({ image: panoramic, caption: h.name + ' · Вечерний вид' })
  if (h.id === 'panorama') photos.push({ image: images.detail, caption: 'Вариант отделки террасы' })
  const similar = homes
    .filter((v) => v !== h)
    .sort((a, b) => Math.abs(a.area - h.area) - Math.abs(b.area - h.area))
    .slice(0, 3)
  const specs = [
    ['Площадь', h.area + ' м²'],
    ['Этажей', h.floors],
    ['Спален', h.beds],
    ['Комнат', h.beds + 1],
    ['Стиль', h.style],
    ['Технология', technologies[h.tech]],
    ['Срок до тёплого контура', h.months + ' мес.'],
  ]
  return (
    <div className="wrap bottom-pad project">
      <nav className="crumbs">
        <a href="/projects/">Все проекты</a>
        <ChevronRight size={14} />
        {h.name}
      </nav>
      <div className="project-title">
        <h1>{h.name}</h1>
        <Actions h={h} />
      </div>
      <Gallery featured list={photos} />
      <section className="split project-info">
        <div>
          <div className="eyebrow">О проекте</div>
          <h2>от {money(cost(h))}</h2>
          <p>{h.description}</p>
          <div className="ctas">
            <a className="btn primary" href="#packages">
              Выбрать комплектацию
            </a>
            {h === model && <ModelLink />}
          </div>
        </div>
        <dl className="specs">
          {specs.map(([key, value]) => (
            <div key={key}>
              <dt>{key}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <Plan h={h} />
      <section className="quote-panel split" id="packages">
        <div>
          <h2>Комплектация</h2>
          <div className="tabs">
            {packages.map((p, i) => (
              <button key={p.name} onClick={() => choose(i)} aria-pressed={i === pack}>
                {p.name}
              </button>
            ))}
          </div>
          <ul className="ticks">
            {packages[pack].items.map((s) => (
              <li key={s}>
                <Check />
                {s}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p>Ориентировочная стоимость</p>
          <h2 aria-live="polite">{money(cost(h, pack))}</h2>
          <a className="btn light" href={calcLink(h, prep(h, pack), true)}>
            <Calculator size={18} />
            Индивидуальный расчёт
          </a>
          <p className="fine">
            В расчёте учтены монолитная плита и круглогодичное проживание. Терраса и благоустройство
            оплачиваются отдельно.
          </p>
        </div>
      </section>
      <div className="section-head">
        <h2>Похожие проекты</h2>
      </div>
      <div className="cards">
        {similar.map((item) => (
          <Card h={item} key={item.id} />
        ))}
      </div>
    </div>
  )
}
