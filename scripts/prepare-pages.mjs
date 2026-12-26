// Prepare a disposable checkout for GitHub Pages; source files in Git stay unchanged.
import ts from 'typescript'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
const base = '/terra-modern-homes'
for (const file of readdirSync('src', { recursive: true })) {
  if (!file.endsWith('.tsx')) continue
  const path = 'src/' + file
  let code = readFileSync(path, 'utf8')
  const ast = ts.createSourceFile(path, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const edits = []
  function visit(n) {
    if (ts.isJsxAttribute(n) && n.name.getText(ast) === 'href' && n.initializer) {
      const i = n.initializer
      const expr = ts.isStringLiteral(i) ? JSON.stringify(i.text) : ts.isJsxExpression(i) && i.expression ? i.expression.getText(ast) : null
      if (expr) edits.push([i.getStart(ast), i.end, '{pagesHref(' + expr + ')}'])
    }
    ts.forEachChild(n, visit)
  }
  visit(ast)
  if (!edits.length) continue
  for (const [start, end, replacement] of edits.reverse()) code = code.slice(0,start) + replacement + code.slice(end)
  code = 'const pagesHref = (href: string) => href.startsWith("/") && !href.startsWith("//") ? "' + base + '" + href : href\n' + code
  writeFileSync(path, code)
}
function replace(path, from, to) {
  const code = readFileSync(path, 'utf8')
  if (!code.includes(from)) throw new Error('Missing expected text in ' + path)
  writeFileSync(path, code.replaceAll(from, to))
}
replace('vite.config.ts', 'plugins: [react()],', 'base: "' + base + '/", plugins: [react()],')
replace('src/config/images.ts', "'/img/'", "'" + base + "/img/'")
replace('src/routes.ts', '=> path.replace(', '=> (path === "' + base + '" ? "/" : path.startsWith("' + base + '/") ? path.slice(' + base.length + ') : path).replace(')
for (const path of ['src/App.tsx','src/prerender.tsx']) {
  replace(path, 'brand.domain + src(', 'new URL(brand.domain).origin + src(')
}
replace('scripts/check.mjs', 'const target = m[1]', 'const target = m[1].replace(/^\\/terra-modern-homes(?=\\/)/, "")')
