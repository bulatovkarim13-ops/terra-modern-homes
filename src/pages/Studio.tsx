import { useRef, useState } from 'react'
import { Box, Calculator, Check, ChevronDown, LayoutGrid, Plus, Minus } from 'lucide-react'
import { brand } from '../config/brand'
import { copy } from '../config/copy'
import { images } from '../config/images'
import { featured, homes, housePath, model } from '../config/catalog'
import { packages } from '../config/packages'
import { technologies } from '../config/calculator'
import { rates } from '../config/prices'
import { floorLabel, money } from '../pricing'
import { Photo, Slides, Card, Gallery, PageTitle, ModelLink, DemoForm, type Shot } from '../ui'

function Hero() {
  const [slide, change] = useState(0)
  const h = featured[slide]
  const pointer = useRef([0, 0])
  return (
    <section
      className="hero"
      aria-label="Избранные проекты студии"
      onTouchStart={(e) => (pointer.current = [e.touches[0].clientX, e.touches[0].clientY])}
      onTouchEnd={(e) => {
        const [x, y] = pointer.current,
          dx = x - e.changedTouches[0].clientX
        if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(y - e.changedTouches[0].clientY))
          change((slide + (dx > 0 ? 1 : 2)) % 3)
      }}
    >
      <div className="hero-world">
        <Photo
          key={slide}
          name={images.panoramas[h.id] || h.photos[0]}
          fast
          alt={'Загородный дом «' + h.name + '»'}
        />
      </div>
      <div className="wrap hero-body">
        <div className="intro">
          <p className="eyebrow">{copy.intro}</p>
          <h1>
            {copy.headline.map((t) => (
              <span key={t}>
                <span>{t}</span>{' '}
              </span>
            ))}
          </h1>
          <div className="ctas">
            <a className="btn light" href="/projects/">
              <LayoutGrid size={18} />
              Смотреть проекты
            </a>
            <a className="btn outline" href="/calculator/">
              <Calculator size={19} />
              Рассчитать стоимость
            </a>
          </div>
        </div>
        <div className="hero-foot">
          <Slides index={slide} count={featured.length} onChange={change} />
          <a className="hero-project" href={housePath(h)}>
            <div key={slide}>
              <strong>Проект «{h.name}»</strong>
              <span>
                {h.area} м² <i /> {floorLabel(h.floors)}
              </span>
            </div>
            <span className="round">
              <Plus size={21} />
            </span>
          </a>
        </div>
      </div>
    </section>
  )
}
function Faq() {
  return (
    <section className="wrap block split" id="faq">
      <div>
        <div className="eyebrow">Полезное</div>
        <h2>Частые вопросы</h2>
      </div>
      <Accordion data={copy.faq} />
    </section>
  )
}
function Accordion({ data }: { data: string[][] }) {
  const [active, set] = useState(-1)
  return (
    <div className="accordion">
      {data.map(([t, d], i) => (
        <div key={t}>
          <h3>
            <button aria-expanded={active === i} onClick={() => set(active === i ? -1 : i)}>
              {t}
              {i === active ? <Minus /> : <Plus />}
            </button>
          </h3>
          {active === i && <p>{d}</p>}
        </div>
      ))}
    </div>
  )
}
export function Home() {
  return (
    <>
      <Hero />
      <section className="wrap block" id="selection">
        <div className="section-head">
          <div>
            <div className="eyebrow">Коллекция {brand.name}</div>
            <h2>Проекты домов</h2>
          </div>
          <a className="btn outline" href="/projects/">
            Все проекты · {homes.length}
          </a>
        </div>
        <div className="cards reveal">
          {[homes[1], homes[2], homes[3]].map((h) => (
            <Card key={h.id} h={h} />
          ))}
        </div>
      </section>
      <section className="studio-split">
        <div className="cover reveal">
          <Photo name={images.studio} alt="Архитектурный макет загородного дома" />
        </div>
        <div className="word">
          <div className="eyebrow">Архитектурная студия</div>
          <h2>
            От участка
            <br />
            до интерьера
          </h2>
          <p>{copy.lead}</p>
          <a className="under" href="/about/">
            О компании
          </a>
        </div>
      </section>
      <section className="wrap block configurator-teaser">
        <div>
          <div className="eyebrow">3D-конфигуратор</div>
          <h2>Дом в деталях</h2>
          <p>
            Посмотрите на «{model.name}» со всех сторон. Примерьте фасады, добавьте террасу и сравните, как
            меняется стоимость дома.
          </p>
          <ModelLink />
        </div>
        <a className="img-box reveal" href="/configurator/" aria-label="Настроить дом в 3D">
          <Photo name={model.photos[0]} alt="Вид на террасу проекта Контур" />
          <span className="round">
            <Box />
          </span>
        </a>
      </section>
      <section className="banner">
        <Photo name={images.detail} alt="Детали отделки фасада" />
        <div className="wrap">
          <div className="eyebrow">Бюджет строительства</div>
          <h2>
            Сколько будет
            <br />
            стоить ваш дом?
          </h2>
          <a className="btn light" href="/calculator/">
            <Calculator size={19} />
            Рассчитать стоимость
          </a>
        </div>
      </section>
      <Faq />
    </>
  )
}
export function About() {
  return (
    <div className="wrap bottom-pad">
      <PageTitle label={'Студия ' + brand.name} title="О компании" />
      <section className="story">
        <div className="cover">
          <Photo fast name={images.studio} alt="Макет одноэтажного дома в студии" />
        </div>
        <div>
          <h2>Дом начинается с участка</h2>
          <p>{copy.lead}</p>
          <p>{copy.philosophy}</p>
          <a className="under" href="/portfolio/">
            Смотреть портфолио
          </a>
        </div>
      </section>
      <section className="story reverse block" id="design">
        <div className="cover reveal">
          <Photo name={images.indoor[0]} alt="Высокая гостиная с панорамными окнами" />
        </div>
        <div>
          <div className="eyebrow">Индивидуальный проект</div>
          <h2>Архитектурное проектирование</h2>
          <p>{copy.architecture}</p>
          <ul className="ticks">
            {copy.deliverables.map((t) => (
              <li key={t}>
                <Check />
                {t}
              </li>
            ))}
          </ul>
          <a href="/contacts/" className="btn primary">
            Связаться со студией
          </a>
        </div>
      </section>
    </div>
  )
}
export function Construction() {
  const [material, choose] = useState(0)
  return (
    <div className="wrap bottom-pad">
      <PageTitle label="От эскиза до приёмки" title="Строительство" />
      <nav className="tabs">
        {[
          ['tech', 'Технологии'],
          ['stages', 'Этапы работ'],
          ['packages', 'Комплектации'],
        ].map(([id, name]) => (
          <a key={id} href={'#' + id}>
            {name}
            <ChevronDown size={15} />
          </a>
        ))}
      </nav>
      <section id="tech" className="story material">
        <div className="cover">
          <Photo
            fast
            key={material}
            name={['blocks', 'frame', 'autumn', 'alps'][material]}
            alt={technologies[material]}
          />
        </div>
        <div>
          <h2>Технологии</h2>
          <div className="tabs">
            {technologies.map((t, i) => (
              <button key={t} aria-pressed={material === i} onClick={() => choose(i)}>
                {t}
              </button>
            ))}
          </div>
          <p key={material}>{copy.technologies[material]}</p>
          <a href={'/projects/?tech=' + material} className="under">
            Проекты с этой технологией
          </a>
        </div>
      </section>
      <section className="split block" id="stages">
        <div>
          <div className="eyebrow">Процесс</div>
          <h2>Этапы работ</h2>
        </div>
        <Accordion data={copy.stages} />
      </section>
      <section id="packages">
        <h2>Комплектации</h2>
        <div className="packs">
          {packages.map((p, i) => (
            <article key={p.name}>
              <h3>{p.name}</h3>
              <p>{p.summary}</p>
              <ul className="ticks">
                {p.items.map((t) => (
                  <li key={t}>
                    <Check />
                    {t}
                  </li>
                ))}
              </ul>
              <strong>{i ? '+ ' + money(rates.packages[i]) + ' / м²' : 'Базовая стоимость'}</strong>
            </article>
          ))}
        </div>
        <a href="/calculator/" className="btn primary">
          Рассчитать стоимость
        </a>
      </section>
    </div>
  )
}
export function Portfolio() {
  const [section, set] = useState(0)
  const sets: Shot[][] = [
    homes.map((h) => ({ image: h.photos[0], caption: 'Дом «' + h.name + '»' })),
    homes.map((h) => ({ image: h.photos[1], caption: 'Интерьер · ' + h.name })),
    images.stages.map((image, i) => ({
      image,
      caption: ['Фундамент', 'Кладка стен', 'Деревянный каркас'][i],
    })),
  ]
  return (
    <div className="wrap bottom-pad">
      <PageTitle label="Галерея концепций" title="Портфолио">
        <p>Демонстрационные визуализации домов, интерьеров и строительных работ.</p>
      </PageTitle>
      <div className="tabs">
        {['Дома', 'Интерьеры', 'Строительство'].map((t, i) => (
          <button key={t} onClick={() => set(i)} aria-pressed={section === i}>
            {t}
          </button>
        ))}
      </div>
      <Gallery key={section} list={sets[section]} />
    </div>
  )
}
export function Contacts() {
  return (
    <div className="wrap bottom-pad contacts">
      <PageTitle label={brand.name} title="Контакты" />
      <div className="split">
        <div>
          <h3>{brand.region}</h3>
          <p>{brand.hours}</p>
          <h3>
            {brand.phone}
            <br />
            {brand.email}
          </h3>
          <p className="fine">Демонстрационные контакты студии</p>
          <div className="cover">
            <Photo name={images.detail} alt="Терраса загородного дома" />
          </div>
        </div>
        <div>
          <h2>Обсудить проект</h2>
          <DemoForm subject="Обсудить проект" />
        </div>
      </div>
    </div>
  )
}
