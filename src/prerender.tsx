import { renderToString } from 'react-dom/server'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { App } from './App'
import { pageTitle, pages, unknown } from './routes'
import { brand } from './config/brand'
import { src, images } from './config/images'
const shell = readFileSync('dist/index.html', 'utf8')
const escaped = (value: string) =>
  value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const sitemap = []
for (const path of [...Object.keys(pages), '/404/']) {
  const [, description, key, skip] = pages[path] || unknown
  const title = escaped(pageTitle(path)),
    desc = escaped(description),
    url = escaped(brand.domain + path)
  const meta = [
    '<meta name="description" content="' + desc + '">',
    '<meta name="robots" content="' + (skip ? 'noindex,follow' : 'index,follow') + '">',
    '<link rel="canonical" href="' + url + '">',
    ...Object.entries({
      title,
      description: desc,
      url,
      image: brand.domain + src(key || images.hero),
      type: 'website',
      locale: 'ru_RU',
      site_name: escaped(brand.name),
    }).map(([n, v]) => '<meta property="og:' + n + '" content="' + v + '">'),
  ].join('\n    ')
  const markup = renderToString(<App initial={path} />)
  const html = shell
    .replace(/<title>.*?<\/title>/, '<title>' + title + '</title>')
    .replace('<!--meta-->', () => meta)
    .replace('id="root"', 'id="root" data-path="' + path + '"')
    .replace('<!--app-->', () => markup)
  if (!html.includes('og:title') || !html.includes('<main')) throw Error('Missing prerender placeholders')
  if (path !== '/404/') mkdirSync('dist' + path, { recursive: true })
  writeFileSync(path === '/404/' ? 'dist/404.html' : 'dist' + path + 'index.html', html)
  if (!skip) sitemap.push('<url><loc>' + url + '</loc></url>')
}
writeFileSync(
  'dist/sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    sitemap.join('\n') +
    '\n</urlset>',
)
writeFileSync('dist/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + brand.domain + '/sitemap.xml\n')
console.log('SSG:', Object.keys(pages).length, 'pages + 404')
