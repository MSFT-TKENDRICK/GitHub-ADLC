// Claims gate. Fails (exit 1) when:
//  - a <Cite id="x"/> in slides.md has no entry in data/claims.mjs
//  - a claim lacks title/url/date/status/n, or two claims share an `n`
//  - a public claim's url is not https
//  - a claim is defined but never cited (warn only)
// Also flags risky wording in slides.md: unsourced percentages, "guarantee", "compliant" without a Cite on the same line.
import { readFileSync, readdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const { CLAIMS } = await import(pathToFileURL(resolve(root, 'data/claims.mjs')).href)
const md = readFileSync(resolve(root, 'slides.md'), 'utf8')

const errors = []
const warnings = []

// Cites come from slides.md and the layouts and components it renders, and from data rows those components cite
// (cite: 'id', wafId: 'id'); the sources slide uses the same rule (data/cited.mjs).
const { citedIds } = await import(pathToFileURL(resolve(root, 'data/cited.mjs')).href)
const dir = (d, ext) => Object.fromEntries(readdirSync(resolve(root, d)).filter(f => f.endsWith(ext)).map(f => [f.slice(0, -ext.length), readFileSync(resolve(root, d, f), 'utf8')]))
const used = citedIds(md, dir('components', '.vue'), dir('layouts', '.vue'), dir('data', '.mjs'))
for (const id of used) if (!CLAIMS[id]) errors.push(`cited but undefined: ${id}`)

const seen = new Map()
for (const [id, c] of Object.entries(CLAIMS)) {
  for (const f of ['n', 'title', 'url', 'date', 'status', 'kind']) if (c[f] === undefined || c[f] === '') errors.push(`${id}: missing ${f}`)
  if (c.kind === 'public' && !/^https:\/\//.test(c.url ?? '')) errors.push(`${id}: public claim needs https url`)
  if (seen.has(c.n)) errors.push(`${id}: duplicate n=${c.n} (also ${seen.get(c.n)})`)
  seen.set(c.n, id)
  if (!used.has(id)) warnings.push(`defined but never cited: ${id}`)
}

// A slide whose figure is marked hypothetical poses an example, not a claim, so its numbers need no source.
// Every slide opens with frontmatter, so separators pair up: slide k runs from seps[2k] to seps[2k+2].
const lines = md.split('\n')
const seps = lines.flatMap((l, i) => /^---\s*$/.test(l) ? [i] : [])
const hypo = new Set()
for (let k = 0; k < seps.length; k += 2) { const a = seps[k], b = seps[k + 2] ?? lines.length; if (/kind="hypothetical"/.test(lines.slice(a, b).join('\n'))) for (let i = a; i < b; i++) hypo.add(i) }
lines.forEach((line, i) => {
  if (/^\s*(#|<!--|---)/.test(line) && !/<(Cite|Maturity)/.test(line)) return
  if (hypo.has(i)) return
  const stripped = line.replace(/style="[^"]*"/g, '')
  const risky = stripped.match(/\b(\d{1,3}\s?%|\d+(\.\d+)?x\b|\d+×|guarantee[sd]?|fully compliant|zero risk|100% safe)/i)
  if (risky && !/<(Cite|Maturity)/.test(line) && !/data-demo|\bdemo\b/i.test(line)) warnings.push(`slides.md:${i + 1}: number/strong claim without <Cite>: "${risky[0]}"`)
})

for (const w of warnings) console.warn('warn  ', w)
for (const e of errors) console.error('ERROR ', e)
console.log(`claims: ${Object.keys(CLAIMS).length} defined, ${used.size} cited, ${errors.length} errors, ${warnings.length} warnings`)
process.exit(errors.length ? 1 : 0)
