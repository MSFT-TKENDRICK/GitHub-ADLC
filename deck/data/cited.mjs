// Which claims the deck cites: <Cite>/<Maturity> ids in slides.md and in the layouts and components the slides render,
// plus ids those components take from data rows (a cite or wafId field). Components and data files that no slide
// renders don't count, so the sources slide lists exactly what the slides show.
// Inputs are raw file text: slides.md, and name -> source maps for components, layouts and data modules.
const tags = t => [...t.matchAll(/<([A-Z][A-Za-z]+)/g)].map(m => m[1])
const dataImports = t => [...t.matchAll(/from\s+'\.\.\/data\/([\w-]+)\.mjs'/g)].map(m => m[1])
const ids = t => [...t.matchAll(/<(?:Cite|Maturity)\s+id="([^"]+)"|\b(?:cite|wafId)\s*:\s*'([^']+)'/g)].map(m => m[1] ?? m[2])

export function citedIds(slides, components, layouts, data) {
  const used = [...new Set([...slides.matchAll(/^layout:\s*([\w-]+)/gm)].map(m => m[1]))].map(n => layouts[n]).filter(Boolean)
  const files = [...used], seen = new Set(), queue = [slides, ...used].flatMap(tags)
  while (queue.length) {
    const n = queue.shift()
    if (seen.has(n) || !components[n]) continue
    seen.add(n)
    files.push(components[n])
    queue.push(...tags(components[n]))
  }
  const mods = new Set(files.flatMap(dataImports))
  return new Set([slides, ...files, ...[...mods].map(m => data[m] ?? '')].flatMap(ids))
}
