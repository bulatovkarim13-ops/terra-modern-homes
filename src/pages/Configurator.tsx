import { useEffect, useRef, useState } from 'react'
import { Check, RotateCcw, Sun, Moon, Plus, Minus, RotateCw, Box, Calculator } from 'lucide-react'
import { model } from '../config/catalog'
import { facades, tints, roofs, type Options } from '../config/calculator'
import { rates } from '../config/prices'
import { packages } from '../config/packages'
import { calcLink, money, quote, toggle, prep, readOptions } from '../pricing'
import type { Viewer } from '../scene/viewer'
import './configurator.css'

export function Configurator({ search }: { search: string }) {
  const [o, update] = useState<Options>(() => {
    const { o } = readOptions(search)
    return {
      ...prep(model, o.pack),
      wall: o.wall,
      tint: o.tint,
      roof: o.roof,
      extras: search ? o.extras : [0],
    }
  })
  const [night, nightMode] = useState(false)
  const [lite, setLite] = useState(false)
  const [ready, done] = useState(false)
  const [failed, fail] = useState(false)
  const [forced, force] = useState(false)
  const canvas = useRef<HTMLDivElement>(null)
  const view = useRef<Viewer | null>(null)
  const latest = useRef({ o, night })
  latest.current = { o, night }
  useEffect(() => {
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
    if ((nav.deviceMemory || 8) < 4 || (nav.hardwareConcurrency || 8) < 4 || nav.connection?.saveData)
      setLite(true)
  }, [])
  useEffect(() => {
    let cancelled = false
    done(false)
    import('../scene/viewer')
      .then(async ({ createViewer }) => {
        if (cancelled) return
        const v = await createViewer(canvas.current!, lite, () => {
          if (!cancelled) {
            force(true)
            setLite(true)
          }
        })
        if (cancelled) {
          v?.destroy()
          return
        }
        if (!v) return
        view.current = v
        v.update(latest.current.o, latest.current.night)
        done(true)
      })
      .catch(() => {
        if (!cancelled) {
          if (!lite) {
            force(true)
            setLite(true)
          } else fail(true)
        }
      })
    return () => {
      cancelled = true
      view.current?.destroy()
      view.current = null
    }
  }, [lite])
  useEffect(() => {
    view.current?.update(o, night)
  }, [o, night])
  const set = (p: Partial<Options>) => update({ ...o, ...p })
  const { total } = quote(o)
  const terrace = o.extras.includes(0)
  const tabs = (field: 'wall' | 'roof' | 'pack', items: string[]) => (
    <div className="tabs">
      {items.map((name, i) => (
        <button key={name} onClick={() => set({ [field]: i })} aria-pressed={i === o[field]}>
          {name}
        </button>
      ))}
    </div>
  )
  return (
    <div className="wrap bottom-pad config">
      <div className="model-title">
        <h1>3D-конфигуратор</h1>
        <a href={'/projects/' + model.id + '/'} className="under">
          Дом «{model.name}» · {model.area} м²
        </a>
      </div>
      <div className="model-layout">
        <div className={'scene ' + (night ? 'evening' : '')}>
          <div
            className="canvas-view"
            ref={canvas}
            role="group"
            aria-label="Модель дома. Вращайте мышью, касанием или клавишами со стрелками. Масштаб меняется клавишами плюс и минус."
            tabIndex={0}
          />
          {!ready && (
            <div className="loading-model">
              <Box />
              {failed ? 'Модель недоступна. Обновите страницу.' : 'Загрузка модели…'}
            </div>
          )}
          <div className="scene-top">
            <div>
              {[Sun, Moon].map((Icon, i) => (
                <button
                  className="icon"
                  key={i}
                  aria-pressed={night === !!i}
                  aria-label={i ? 'Вечер' : 'День'}
                  title={i ? 'Вечер' : 'День'}
                  onClick={() => nightMode(!!i)}
                >
                  <Icon />
                </button>
              ))}
            </div>
            <button
              className="icon"
              aria-label="Исходный ракурс"
              title="Исходный ракурс"
              onClick={() => view.current?.reset()}
            >
              <RotateCcw />
            </button>
          </div>
          <div className="scene-bottom">
            <div>
              <button className="icon" aria-label="Отдалить" onClick={() => view.current?.zoom(0.86)}>
                <Minus />
              </button>
              <button className="icon" aria-label="Приблизить" onClick={() => view.current?.zoom(1.16)}>
                <Plus />
              </button>
            </div>
            <button className="icon" aria-label="Повернуть дом" onClick={() => view.current?.rotate()}>
              <RotateCw />
            </button>
          </div>
        </div>
        <div className="controls">
          <h3>Материал фасада</h3>
          {tabs('wall', facades)}
          <h3>
            Цвет <span>{tints[o.tint][0]}</span>
          </h3>
          <div className="swatches">
            {tints.map(([name, color], i) => (
              <button
                key={name}
                style={{ background: color }}
                title={name}
                aria-label={name}
                aria-pressed={i === o.tint}
                onClick={() => set({ tint: i })}
              >
                {i === o.tint && <Check size={17} color={i === 3 ? '#222' : 'white'} />}
              </button>
            ))}
          </div>
          <h3>Кровля</h3>
          {tabs('roof', roofs)}
          <button
            className="switchrow"
            role="switch"
            aria-checked={terrace}
            onClick={() => set({ extras: toggle(o.extras, 0) })}
          >
            <span>
              Терраса 24 м² <small>+ {money(rates.extras[0])}</small>
            </span>
            <i />
          </button>
          <h3>Комплектация</h3>
          {tabs(
            'pack',
            packages.map((p) => p.name),
          )}
          <div className="estimate">
            <span>Ориентировочная стоимость</span>
            <strong aria-live="polite">{money(total)}</strong>
            <a className="btn primary" href={calcLink(model, o, true)}>
              <Calculator size={18} />
              Подробный расчёт
            </a>
          </div>
        </div>
        <div className="model-notes">
          <p className="fine">Перетащите, чтобы повернуть. Масштаб меняется колесом или двумя пальцами.</p>
          <button
            className="switchrow"
            role="switch"
            aria-checked={lite}
            disabled={forced}
            title={forced ? 'WebGL недоступен' : undefined}
            onClick={() => setLite(!lite)}
          >
            Облегчённый режим
            <i />
          </button>
        </div>
      </div>
      <p className="fine model-note">
        Концептуальная модель проекта «Контур». Цвет и освещение не влияют на стоимость. Изменения
        комплектации учитываются в смете.
      </p>
    </div>
  )
}
