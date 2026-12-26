import { useEffect, useRef, useState } from 'react'
import { Header, Footer, OverlayView, Store, type Overlay, type Lists } from './ui'
import { Home, About, Construction, Contacts, Portfolio } from './pages/Studio'
import { Catalog, Saved } from './pages/Catalog'
import { HousePage } from './pages/HousePage'
import { Calculator } from './pages/Calculator'
import { Configurator } from './pages/Configurator'
import { norm, pages, pageTitle, unknown } from './routes'
import { findHome } from './config/catalog'
import { src, images } from './config/images'
import { brand } from './config/brand'
type LocationInfo = { path: string; search: string }
function Page({ path, search }: LocationInfo) {
  switch (path) {
    case '/':
      return <Home />
    case '/projects/':
      return <Catalog search={search} />
    case '/favorites/':
      return <Saved />
    case '/compare/':
      return <Saved compare />
    case '/calculator/':
      return <Calculator search={search} />
    case '/configurator/':
      return <Configurator search={search} />
    case '/construction/':
      return <Construction />
    case '/about/':
      return <About />
    case '/portfolio/':
      return <Portfolio />
    case '/contacts/':
      return <Contacts />
  }
  const h = findHome(path.split('/')[2])
  return h && pages[path] ? (
    <HousePage h={h} />
  ) : (
    <div className="wrap empty">
      <h1>Страница не найдена</h1>
      <a className="btn primary" href="/">
        На главную
      </a>
    </div>
  )
}
const key = 'terra:shortlists:v1'
function load(): Lists {
  const lists: Lists = { favorites: [], compare: [] }
  try {
    const data = JSON.parse(localStorage.getItem(key) || '{}')
    for (const k of ['favorites', 'compare'] as const)
      if (Array.isArray(data[k]))
        lists[k] = data[k].filter((id: string) => !!findHome(id)).slice(0, k === 'compare' ? 3 : 12)
  } catch {}
  return lists
}
export function App({ initial }: { initial: string }) {
  const [{ path, search }, go] = useState({ path: initial, search: '' })
  const [lists, setLists] = useState<Lists>({ favorites: [], compare: [] })
  const [overlay, show] = useState<Overlay | null>(null)
  const [notice, notify] = useState<{ text: string; compare: boolean } | null>(null)
  const main = useRef<HTMLElement>(null)
  const first = useRef(true)
  useEffect(() => {
    setLists(load())
    if (location.search) go({ path: initial, search: location.search })
    const update = () => {
      go({ path: norm(location.pathname), search: location.search })
      show(null)
      notify(null)
    }
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element).closest('a')
      if (!a || a.target || a.download || a.origin !== location.origin || !pages[norm(a.pathname)]) return
      e.preventDefault()
      const same = location.pathname === a.pathname && location.search === a.search
      if (location.href !== a.href) history.pushState(null, '', a.href)
      update()
      if (same)
        requestAnimationFrame(() => {
          if (!a.hash) window.scrollTo(0, 0)
          else
            document
              .getElementById(a.hash.slice(1))
              ?.scrollIntoView({
                behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
              })
        })
    }
    document.addEventListener('click', click)
    window.addEventListener('popstate', update)
    return () => {
      document.removeEventListener('click', click)
      window.removeEventListener('popstate', update)
    }
  }, [initial])
  useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => notify(null), 3200)
    return () => clearTimeout(t)
  }, [notice])
  useEffect(() => {
    const init = first.current
    first.current = false
    document.title = pageTitle(path)
    const [, desc, photo, privatePage] = pages[path] || unknown
    const url = brand.domain + path
    const tags: Record<string, string> = {
      description: desc,
      robots: privatePage ? 'noindex,follow' : 'index,follow',
      'og:title': document.title,
      'og:description': desc,
      'og:image': brand.domain + src(photo || images.hero),
      'og:url': url,
    }
    for (const [key, value] of Object.entries(tags)) {
      const meta = document.querySelector('meta[name="' + key + '"],meta[property="' + key + '"]')
      if (meta) meta.setAttribute('content', value)
    }
    document.querySelector('link[rel=canonical]')?.setAttribute('href', url)
    if (!init) {
      main.current?.focus({ preventScroll: true })
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
    if (location.hash)
      requestAnimationFrame(() =>
        document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }),
      )
    let cancelled = false,
      clean: (() => void) | undefined
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && document.querySelector('.hero,.reveal')) {
      import('./motion')
        .then(({ motion }) => {
          if (!cancelled) clean = motion()
        })
        .catch(() => {})
    }
    return () => {
      cancelled = true
      clean?.()
    }
  }, [path, search])
  function toggle(k: keyof Lists, id: string) {
    const compare = k === 'compare',
      on = lists[k].includes(id)
    if (compare && !on && lists[k].length >= 3) {
      notify({ compare, text: 'В сравнении уже три дома. Удалите один из них.' })
      return
    }
    const next = { ...lists, [k]: on ? lists[k].filter((n) => n !== id) : [...lists[k], id] }
    setLists(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {}
    notify({
      compare,
      text: on ? 'Проект убран' : compare ? 'Добавлено в сравнение' : 'Добавлено в избранное',
    })
  }
  return (
    <Store.Provider value={{ path, lists, toggle, show }}>
      <a className="skip" href="#main">
        К содержанию
      </a>
      <Header />
      <main id="main" ref={main} tabIndex={-1} className={path === '/' ? '' : 'interior'} key={path + search}>
        <Page path={path} search={search} />
      </main>
      <Footer />
      {overlay && <OverlayView value={overlay} key={overlay.kind} />}
      {notice && (
        <div className="toast" role="status">
          {notice.text} <a href={notice.compare ? '/compare/' : '/favorites/'}>Открыть</a>
        </div>
      )}
    </Store.Provider>
  )
}
