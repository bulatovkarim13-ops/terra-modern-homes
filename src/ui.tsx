import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import {
  Check,
  ChartNoAxesColumn,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Heart,
  Maximize2,
  Menu,
  X,
  Box,
} from 'lucide-react'
import { src, images } from './config/images'
import { brand } from './config/brand'
import { more, navigation } from './config/copy'
import { type House, housePath } from './config/catalog'
import { bedsLabel, cost, floorLabel, money } from './pricing'
export type Shot = { image: string; caption: string }
export type Overlay =
  | { kind: 'form'; subject: string }
  | { kind: 'menu' }
  | { kind: 'photo'; items: Shot[]; index: number }
export type Lists = { favorites: string[]; compare: string[] }
export const Store = createContext<{
  path: string
  lists: Lists
  toggle: (key: keyof Lists, id: string) => void
  show: (value: Overlay | null) => void
}>(null!)
export const useSite = () => useContext(Store)
export function Photo({
  name,
  alt = '',
  fast = false,
  small = false,
  className = '',
}: {
  name: string
  alt?: string
  fast?: boolean
  small?: boolean
  className?: string
}) {
  const pano = Object.values(images.panoramas).includes(name)
  return (
    <img
      className={className}
      src={src(name, small)}
      srcSet={
        !small && !name.startsWith('inside')
          ? src(name, true) +
            ' ' +
            (pano ? '1100' : '490') +
            'w, ' +
            src(name) +
            ' ' +
            (pano ? '1672' : '760') +
            'w'
          : undefined
      }
      sizes={pano ? '100vw' : '(max-width: 500px) 100vw, 760px'}
      loading={fast ? 'eager' : 'lazy'}
      fetchPriority={fast ? 'high' : 'auto'}
      decoding="async"
      alt={alt}
    />
  )
}
export function Logo() {
  return (
    <a className="logo" href="/" aria-label={brand.name + ' — на главную'}>
      <svg viewBox="0 0 52 37" aria-hidden="true">
        <path
          d="M1 34 19 3l18 31-5.6.1L19 12.8 6.5 34zM11.5 34 19 21l7.5 13zM39 28 26.8 7 29.6 2.3 48 34h-5.7z"
          fill="currentColor"
        />
      </svg>
      {brand.name}
    </a>
  )
}
export function Header() {
  const { path, lists, show } = useSite()
  const [scrolled, scroll] = useState(false)
  const [expand, setExpand] = useState(false)
  const drop = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const check = () => scroll(window.scrollY > 50)
    check()
    const close = (e: Event) => {
      if (!drop.current?.contains(e.target as Node)) setExpand(false)
    }
    window.addEventListener('scroll', check, { passive: true })
    document.addEventListener('pointerdown', close)
    return () => {
      window.removeEventListener('scroll', check)
      document.removeEventListener('pointerdown', close)
    }
  }, [])
  useEffect(() => setExpand(false), [path])
  return (
    <header
      className={
        'site-head ' + (path === '/' && !scrolled ? 'on-photo ' : '') + (scrolled ? 'compressed' : '')
      }
    >
      <div className="wrap topbar">
        <Logo />
        <nav className="desktop-nav" aria-label="Основное меню">
          {navigation.map(([name, url], i) =>
            i === 1 ? (
              <div
                key={url}
                ref={drop}
                className="dropdown"
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) setExpand(false)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setExpand(false)
                }}
              >
                <button aria-expanded={expand} onClick={() => setExpand(!expand)}>
                  {name} <ChevronDown size={14} />
                </button>
                {expand && (
                  <div className="drop-list">
                    {[['Всё о строительстве', url], ...more, ['Калькулятор', '/calculator/']].map(
                      ([n, u]) => (
                        <a key={u} href={u} onClick={() => setExpand(false)}>
                          {n}
                        </a>
                      ),
                    )}
                  </div>
                )}
              </div>
            ) : (
              <a key={url} aria-current={path === url ? 'page' : undefined} href={url}>
                {name}
              </a>
            ),
          )}
        </nav>
        <div className="utilities">
          <a
            className="icon"
            href="/favorites/"
            aria-label={'Избранное, ' + lists.favorites.length}
            title="Избранное"
          >
            <Heart />
            {lists.favorites.length > 0 && <b>{lists.favorites.length}</b>}
          </a>
          <a
            className="icon"
            href="/compare/"
            aria-label={'Сравнение, ' + lists.compare.length}
            title="Сравнение"
          >
            <ChartNoAxesColumn size={25} />
            {lists.compare.length > 0 && <b>{lists.compare.length}</b>}
          </a>
          <button
            className="btn outline header-cta"
            onClick={() => show({ kind: 'form', subject: 'Обсудить проект' })}
          >
            Обсудить проект
          </button>
          <button className="icon hamb" aria-label="Открыть меню" onClick={() => show({ kind: 'menu' })}>
            <Menu />
          </button>
        </div>
      </div>
    </header>
  )
}
export function Footer() {
  const { show } = useSite()
  return (
    <footer>
      <div className="wrap">
        <div className="foot-top">
          <div>
            <Logo />
            <p>{brand.region}</p>
          </div>
          <nav aria-label="Разделы сайта">
            {navigation.map(([n, u]) => (
              <a key={u} href={u}>
                {n}
              </a>
            ))}
          </nav>
          <nav aria-label="Материалы">
            {more.map(([n, u]) => (
              <a key={u} href={u}>
                {n}
              </a>
            ))}
          </nav>
          <div>
            <a className="phone" href="/contacts/">
              {brand.email}
            </a>
            <button className="btn light" onClick={() => show({ kind: 'form', subject: 'Обсудить проект' })}>
              Обсудить проект
            </button>
          </div>
        </div>
        <div className="foot-bottom">
          <span>© {brand.name} · 2026</span>
          <span>{brand.disclaimer}</span>
        </div>
      </div>
    </footer>
  )
}
export function DemoForm({ subject }: { subject: string }) {
  const [done, set] = useState(false)
  return done ? (
    <div className="success" role="status">
      <Check size={36} />
      <h3>Заявка готова</h3>
      <p>В деморежиме данные остаются в браузере. Заявка не отправлена, обратного звонка не будет.</p>
      <button className="under" onClick={() => set(false)}>
        Заполнить ещё раз
      </button>
    </div>
  ) : (
    <form
      autoComplete="off"
      onSubmit={(e) => {
        e.preventDefault()
        set(true)
      }}
    >
      <p className="fine">
        Деморежим. Используйте вымышленные данные. Форма ничего не отправляет и не сохраняет.
      </p>
      <label>
        Имя
        <input required minLength={2} maxLength={60} pattern=".*[^ ].*" placeholder="Алексей" />
      </label>
      <label>
        Телефон
        <input
          type="tel"
          autoComplete="off"
          required
          inputMode="tel"
          maxLength={22}
          placeholder="+7 (000) 000-00-00"
          onInput={(e) => {
            const f = e.currentTarget
            f.setCustomValidity(
              /^[+0-9 ()–-]+$/.test(f.value) && /^\d{10,15}$/.test(f.value.replace(/\D/g, ''))
                ? ''
                : 'Введите от 10 до 15 цифр',
            )
          }}
        />
      </label>
      <label>
        Пожелания
        <textarea
          rows={2}
          maxLength={700}
          placeholder="Что важно учесть в проекте?"
          defaultValue={subject === 'Обсудить проект' ? '' : subject}
        />
      </label>
      <button className="btn primary" type="submit">
        Сформировать заявку
      </button>
    </form>
  )
}
export function Slides({
  index,
  count,
  onChange,
}: {
  index: number
  count: number
  onChange: (i: number) => void
}) {
  return (
    <div className="slides">
      <button
        className="round"
        onClick={() => onChange((index + count - 1) % count)}
        aria-label="Предыдущий кадр"
      >
        <ChevronLeft />
      </button>
      <button className="round" onClick={() => onChange((index + 1) % count)} aria-label="Следующий кадр">
        <ChevronRight />
      </button>
      <div className="counter" aria-live="polite">
        {String(index + 1).padStart(2, '0')}
        <span>
          <i style={{ width: ((index + 1) / count) * 100 + '%' }} />
        </span>
        {String(count).padStart(2, '0')}
      </div>
    </div>
  )
}
export function OverlayView({ value }: { value: Overlay }) {
  const { show } = useSite()
  const dialog = useRef<HTMLDialogElement>(null)
  const [index, set] = useState(value.kind === 'photo' ? value.index : 0)
  const x = useRef(0)
  useEffect(() => {
    const d = dialog.current!
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    d.showModal()
    return () => {
      d.close()
      document.body.style.overflow = prev
    }
  }, [])
  const change = (delta: number) => {
    if (value.kind === 'photo') set((i) => (i + delta + value.items.length) % value.items.length)
  }
  return (
    <dialog
      ref={dialog}
      className={value.kind}
      onCancel={() => show(null)}
      onClick={(e) => {
        if (e.target === dialog.current) show(null)
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') change(-1)
        if (e.key === 'ArrowRight') change(1)
      }}
      aria-label={{ menu: 'Меню сайта', photo: 'Просмотр изображений', form: 'Обсудить проект' }[value.kind]}
    >
      <div className="dialog-in">
        <button className="icon close" aria-label="Закрыть" onClick={() => show(null)}>
          <X />
        </button>
        {value.kind === 'menu' ? (
          <>
            <Logo />
            <nav>
              {[...navigation, ...more, ['Калькулятор', '/calculator/']].map(([label, url]) => (
                <a href={url} key={url}>
                  {label}
                </a>
              ))}
            </nav>
            <button
              className="btn primary"
              onClick={() => show({ kind: 'form', subject: 'Обсудить проект' })}
            >
              Обсудить проект
            </button>
          </>
        ) : value.kind === 'photo' ? (
          <>
            <div
              className="large-shot"
              onTouchStart={(e) => (x.current = e.touches[0].clientX)}
              onTouchEnd={(e) => {
                const dx = e.changedTouches[0].clientX - x.current
                if (Math.abs(dx) > 45) change(dx < 0 ? 1 : -1)
              }}
            >
              <Photo fast name={value.items[index].image} alt={value.items[index].caption} key={index} />
            </div>
            <div className="photo-caption">
              <span>{value.items[index].caption}</span>
              <Slides index={index} count={value.items.length} onChange={set} />
            </div>
          </>
        ) : (
          <>
            <div className="eyebrow">Связаться со студией</div>
            <h2>Обсудить проект</h2>
            <DemoForm subject={value.subject} />
          </>
        )}
      </div>
    </dialog>
  )
}
export function Actions({ h }: { h: House }) {
  const { lists, toggle } = useSite()
  return (
    <div className="actions">
      {(['favorites', 'compare'] as const).map((key, i) => {
        const on = lists[key].includes(h.id),
          label =
            (on
              ? 'Убрать из ' + (i ? 'сравнения' : 'избранного')
              : 'Добавить в ' + (i ? 'сравнение' : 'избранное')) +
            ' — ' +
            h.name
        return (
          <button
            key={key}
            className="icon"
            aria-label={label}
            title={label}
            aria-pressed={on}
            onClick={() => toggle(key, h.id)}
          >
            {i ? <ChartNoAxesColumn /> : <Heart fill={on ? 'currentColor' : 'none'} />}
          </button>
        )
      })}
    </div>
  )
}
export function Card({ h, fast = false }: { h: House; fast?: boolean }) {
  return (
    <article className="card">
      <a href={housePath(h)}>
        <div className="img-box">
          <Photo name={h.photos[0]} alt={'Дом «' + h.name + '»'} fast={fast} small={h.id === 'panorama'} />
        </div>
        <div className="cap">
          <h3>{h.name}</h3>
          <span>от {money(cost(h))}</span>
        </div>
        <div className="card-meta">
          <span>{h.area} м²</span>
          <span>{floorLabel(h.floors)}</span>
          <span>{bedsLabel(h.beds)}</span>
        </div>
      </a>
      <Actions h={h} />
    </article>
  )
}
export function PageTitle({
  title,
  label,
  children,
}: {
  title: string
  label: string
  children?: ReactNode
}) {
  return (
    <div className="page-title">
      <div>
        <div className="eyebrow">{label}</div>
        <h1>{title}</h1>
      </div>
      {children}
    </div>
  )
}
export function Gallery({ list, featured = false }: { list: Shot[]; featured?: boolean }) {
  const { show } = useSite()
  return (
    <div className={'gallery ' + (featured ? 'gallery-feature' : '')}>
      {(featured ? list.slice(0, 2) : list).map((shot, index) => (
        <button
          key={shot.image}
          className="img-box"
          onClick={() => show({ kind: 'photo', index, items: list })}
          aria-label={'Увеличить · ' + shot.caption}
        >
          <Photo name={shot.image} alt={shot.caption} fast={featured} />
          <span className="zoom">
            <Maximize2 size={18} />
          </span>
          {featured && index === 0 && <span className="photo-count">Все фото · {list.length}</span>}
          {!featured && <span className="shot-title">{shot.caption}</span>}
        </button>
      ))}
    </div>
  )
}
export function ModelLink() {
  return (
    <a className="btn primary" href="/configurator/">
      <Box size={19} />
      Открыть в 3D
    </a>
  )
}
