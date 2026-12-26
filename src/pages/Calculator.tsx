import { useState } from 'react'
import { Check, Pencil, RotateCcw } from 'lucide-react'
import {
  purposes,
  steps,
  limits,
  technologies,
  bases,
  extraNames,
  roofs,
  facades,
  tints,
  type Options,
} from '../config/calculator'
import { packages } from '../config/packages'
import { rates } from '../config/prices'
import { money, quote, floorLabel, readOptions, toggle } from '../pricing'
import { useSite } from '../ui'
const rate = (n: number) => (n ? '+ ' + money(n) + ' / м²' : 'Включено')
export function Calculator({ search }: { search: string }) {
  const { show } = useSite()
  const { o: initial, h, summary } = readOptions(search)
  const [o, update] = useState(initial)
  const [step, setStep] = useState(summary ? 7 : 0)
  const [editing, edit] = useState(false)
  const [before, setBefore] = useState(o)
  const [area, write] = useState(String(initial.area))
  const set = (patch: Partial<Options>) => update({ ...o, ...patch })
  const invalid = Number(area) < limits.min || Number(area) > limits.max || !Number.isInteger(+area)
  const { rows, total } = quote(o)
  const terraceDetails = Boolean(o.roof || o.wall || o.tint || h?.id === 'kontur')
  const extrasList = o.extras.map((i) => extraNames[i]).join(', ') || 'Без дополнений'
  const values = [
    purposes[o.use],
    o.area + ' м²',
    floorLabel(o.floors),
    technologies[o.tech],
    bases[o.base],
    packages[o.pack].name,
    extrasList,
  ]
  const design =
    facades[o.wall] + ', ' + tints[o.tint][0].toLowerCase() + ' · ' + roofs[o.roof].toLowerCase() + ' кровля'
  const move = (n: number, quick = false) => {
    if (quick && !editing) setBefore(o)
    setStep(n)
    edit(quick)
    if (n !== 1) write(String(o.area))
    if (window.scrollY > 30) window.scrollTo({ top: 0, behavior: 'instant' })
  }
  const choices = (
    key: 'use' | 'floors' | 'tech' | 'base' | 'pack' | 'extras',
    names: string[],
    descs: string[],
  ) =>
    names.map((name, i) => {
      const v = key === 'floors' ? i + 1 : i
      const on = key === 'extras' ? o.extras.includes(i) : o[key] === v
      return (
        <button
          className="choice"
          key={name}
          aria-pressed={on}
          onClick={() => set(key === 'extras' ? { extras: toggle(o.extras, i) } : { [key]: v })}
        >
          <span>
            {name}
            <small>{descs[i]}</small>
          </span>
          <i>{on && <Check size={16} />}</i>
        </button>
      )
    })
  return (
    <div className="wrap bottom-pad calculator">
      <div className="calc-top">
        <div className="eyebrow">Калькулятор{h ? ' · ' + h.name : ''}</div>
        <span>
          Шаг {step + 1} из {steps.length}
        </span>
      </div>
      <div className="progress">
        {steps.map((name, i) => (
          <button
            title={name}
            key={i}
            aria-label={name}
            className={step >= i ? 'passed' : ''}
            aria-current={i === step ? 'step' : undefined}
            disabled={!editing && i > step}
            onClick={() => move(i, i !== 7 && (editing || step === 7))}
          />
        ))}
      </div>
      <div className="workspace">
        <section className="step" key={step}>
          <h1>{steps[step]}</h1>
          {step < 7 ? (
            <>
              <div className="choices">
                {step === 0 &&
                  choices('use', purposes, [
                    'Круглый год, с усиленным утеплением',
                    'Сезонное проживание',
                    'Для коротких поездок и гостей',
                  ])}
                {step === 1 && (
                  <div className="area">
                    <label>
                      Общая площадь всех этажей
                      <div>
                        <input
                          value={area}
                          aria-label="Площадь дома"
                          type="number"
                          min={limits.min}
                          max={limits.max}
                          inputMode="numeric"
                          onChange={(e) => {
                            const v = e.target.value
                            write(v)
                            if (+v >= limits.min && +v <= limits.max && Number.isInteger(+v))
                              set({ area: +v })
                          }}
                        />{' '}
                        м²
                      </div>
                    </label>
                    <input
                      type="range"
                      aria-label="Выбрать площадь"
                      min={limits.min}
                      max={limits.max}
                      value={o.area}
                      onChange={(e) => {
                        write(e.target.value)
                        set({ area: +e.target.value })
                      }}
                    />
                    <div>
                      <span>{limits.min} м²</span>
                      <span>{limits.max} м²</span>
                    </div>
                    {invalid && (
                      <p role="alert">
                        Укажите целое число от {limits.min} до {limits.max}.
                      </p>
                    )}
                  </div>
                )}
                {step === 2 &&
                  choices(
                    'floors',
                    ['Один этаж', 'Два этажа'],
                    [
                      'Без лестницы, все комнаты на одном уровне',
                      'Меньше площадь основания, учтены лестница и перекрытие',
                    ],
                  )}
                {step === 3 &&
                  choices(
                    'tech',
                    technologies,
                    rates.walls.map((n) => money(n) + ' / м²'),
                  )}
                {step === 4 &&
                  choices(
                    'base',
                    bases,
                    rates.foundation.map((n) => money(n) + ' / м² основания'),
                  )}
                {step === 5 &&
                  choices(
                    'pack',
                    packages.map((p) => p.name),
                    packages.map((p, i) => rate(rates.packages[i]) + ' · ' + p.summary),
                  )}
                {step === 6 &&
                  choices(
                    'extras',
                    extraNames,
                    rates.extras.map((n) => '+ ' + money(n)),
                  )}
              </div>
              {step === 4 && (
                <p className="fine">
                  Расчётное пятно застройки — {Math.ceil(o.area / o.floors)} м². Фундамент подбирают по
                  результатам изысканий.
                </p>
              )}
              {step === 6 && <p className="fine">Можно выбрать несколько услуг или пропустить этот шаг.</p>}
              <div className="step-buttons">
                {(step > 0 || editing) && (
                  <button
                    className="under"
                    onClick={() => {
                      if (editing) {
                        update(before)
                        move(7)
                        write(String(before.area))
                      } else move(step - 1)
                    }}
                  >
                    {editing ? 'Отменить' : 'Назад'}
                  </button>
                )}
                <button
                  className="btn primary"
                  disabled={step === 1 && invalid}
                  onClick={() => move(editing ? 7 : step + 1)}
                >
                  {editing ? 'Готово' : step === 6 ? 'Показать расчёт' : 'Далее'}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="summary-list">
                {values.map((value, i) => (
                  <button key={i} aria-label={'Изменить · ' + steps[i]} onClick={() => move(i, true)}>
                    <span>
                      {steps[i]}
                      <strong>{value}</strong>
                    </span>
                    <Pencil size={17} />
                  </button>
                ))}
              </div>
              {terraceDetails && (
                <div className="summary-design">
                  <span>{design}</span>
                  <a
                    className="under"
                    href={
                      '/configurator/?' +
                      new URLSearchParams({
                        wall: String(o.wall),
                        roof: String(o.roof),
                        tint: String(o.tint),
                        pack: String(o.pack),
                        extras: o.extras.join(','),
                      })
                    }
                  >
                    К модели «Контур»
                  </a>
                </div>
              )}
              <button
                className="under"
                onClick={() => {
                  move(0)
                  update(initial)
                  write(String(initial.area))
                }}
              >
                <RotateCcw size={15} />
                Начать заново
              </button>
            </>
          )}
        </section>
        <aside className="bill">
          <div className="eyebrow">Предварительный расчёт</div>
          <h2 aria-live="polite">{money(total)}</h2>
          <p>
            {o.area} м² · {floorLabel(o.floors)} · {packages[o.pack].name}
          </p>
          <dl>
            {rows.map(([label, sum, note]) => (
              <div key={label}>
                <dt>
                  {label}
                  <small>{note}</small>
                </dt>
                <dd>{sum ? money(sum) : 'Включено'}</dd>
              </div>
            ))}
          </dl>
          {step === 7 && (
            <button
              className="btn light"
              onClick={() =>
                show({
                  kind: 'form',
                  subject: [h?.name, ...values, terraceDetails ? design : '', money(total)]
                    .filter(Boolean)
                    .join(' · '),
                })
              }
            >
              Обсудить расчёт
            </button>
          )}
          <p className="fine">
            Пример расчёта без участка, внешних сетей и доставки. В основе — площадь всех этажей. Для
            фундамента и надбавки за кровлю используем площадь дома, делённую на число этажей с округлением
            вверх.
          </p>
        </aside>
      </div>
    </div>
  )
}
