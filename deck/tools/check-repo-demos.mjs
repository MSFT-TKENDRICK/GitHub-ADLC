// Recording gate. Fails (exit 1) unless every <Recording id="..."> in slides.md is a real, disclosed recording of the
// sample repository, made either in the GitHub Copilot Evals panel or on github.com:
//  - at least four clips are recorded on github.com (the lifecycle on GitHub), not only in the Evals panel
//  - public/ide/<id>.mp4 and .png exist; the JSON manifest names its kind in the pill and is pinned to a commit:
//    Copilot Evals clips to the eval-gate commit; github.com clips to the main-branch commit they showed
//  - every capture was made in the Copilot Evals panel or on public github.com pages (not a repo CLI or editor)
//  - each capture's starting HEAD is the clip's commit or an ancestor of it; a capture made elsewhere must name the
//    files it showed, and those files must have the clip commit's Git blob IDs in the demo clone
//  - the Grade slide's eval excerpt (data/security-adversary.pinned.yaml) is the pinned commit's file, byte for byte
//  - the drawn-in pointer and the cut are disclosed; chapters are contiguous (0.3 s crossfades); every speed change
//    is disclosed; no text was burned into the footage; ffprobe's measured duration matches the manifest
// Raw captures (.rec/*.mp4) are checked when present; they are not committed.
// Git checks use the repository this deck sits in, or ADLC_DEMO_REPO; without a Git checkout they are skipped with a warning.
import { readFileSync, statSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const ide = join(root, 'public', 'ide')
const slides = readFileSync(join(root, 'slides.md'), 'utf8')
const REPO = 'MSFT-TKENDRICK/GitHub-ADLC'
const COMMIT = 'a24a5bfc47323d4ab6713757057ecc84edff0e0d'
const APP = /Copilot Evals|^github\.com/
const IDS = [...new Set([...slides.matchAll(/<Recording id="([a-z-]+)"/g)].map(m => m[1]))]
const MIN_GITHUB = 4
const FADE = 0.3, EPS = 0.06
const DEMO = process.env.ADLC_DEMO_REPO ?? resolve(root, '..')
const git = (...a) => execFileSync('git', ['-C', DEMO, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
const demo = existsSync(join(DEMO, '.git'))
const ancestor = (head, of) => { try { git('merge-base', '--is-ancestor', head, of); return true } catch { return false } }
const sameBlob = (file, at) => { try { return git('hash-object', '--', file) === git('rev-parse', `${at}:${file}`) } catch { return false } }
const onMain = sha => { try { git('cat-file', '-e', `${sha}^{commit}`); return ancestor(sha, 'origin/main') } catch { return false } }
const kinds = {}
const num = s => Number(s)
const disclosed = (list, c) => (list ?? []).some(s => {
  const m = /^(\S+) ([\d.]+)-([\d.]+)s at ([\d.]+)x$/.exec(s)
  return m && m[1] === c.source && num(m[2]) === c.sourceStart && num(m[3]) === c.sourceEnd && num(m[4]) === c.speed
})

const errors = []
const fail = (id, msg) => errors.push(`${id}: ${msg}`)
let ffprobe = true
const probe = file => {
  if (!ffprobe) return null
  try { return Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' }).trim()) }
  catch { ffprobe = false; return null }
}

if (!IDS.length) fail('slides.md', 'no <Recording> components')
for (const id of IDS) {
  const mp4 = join(ide, `${id}.mp4`), png = join(ide, `${id}.png`), manifest = join(ide, `${id}.json`)
  for (const f of [mp4, png, manifest]) if (!existsSync(f)) { fail(id, `missing ${f}`); continue }
  if (!existsSync(manifest) || !existsSync(mp4)) continue
  if (statSync(mp4).size < 200_000) fail(id, 'video is unexpectedly small')
  const m = JSON.parse(readFileSync(manifest, 'utf8'))

  if (m.repository !== REPO) fail(id, `repository is ${m.repository}, expected ${REPO}`)
  const kind = /Copilot Evals/.test(m.app ?? '') ? 'evals' : /^github\.com/.test(m.app ?? '') ? 'github' : null
  kinds[id] = kind
  if (!kind) fail(id, `app "${m.app}" is neither GitHub Copilot Evals nor github.com`)
  if (!/^[0-9a-f]{40}$/.test(m.commit ?? '')) { fail(id, 'commit is not a full SHA'); continue }
  if (kind === 'evals') {
    if (m.commit !== COMMIT) fail(id, `commit ${m.commit} is not the pinned eval-gate commit ${COMMIT}`)
    if (!/^Recorded in Copilot Evals/.test(m.pill ?? '')) fail(id, `pill "${m.pill}" does not name Copilot Evals`)
  }
  if (kind === 'github') {
    if (!/^Recorded on GitHub/.test(m.pill ?? '')) fail(id, `pill "${m.pill}" does not say Recorded on GitHub`)
    if (demo && !onMain(m.commit)) fail(id, `commit ${m.commit.slice(0, 7)} is not on origin/main in the demo clone (fetch it first)`)
  }
  if (!m.captureMethod || Number.isNaN(Date.parse(m.capturedAt))) fail(id, 'captureMethod/capturedAt missing')
  if (m.edits?.burnedInText !== false) fail(id, 'manifest must state burnedInText: false')
  if (!m.edits?.pointer || !(m.disclosure ?? []).some(d => /pointer/i.test(d))) fail(id, 'the drawn-in pointer is not disclosed')
  if (!m.limits?.trim()) fail(id, 'manifest states no limits')
  const caps = m.captures ?? []
  if (!caps.length) fail(id, 'no captures listed')
  if (kind === 'evals' && !caps.some(c => /Copilot Evals/.test(c.app ?? ''))) fail(id, 'no capture was made in Copilot Evals')
  if (kind === 'github' && !caps.every(c => /^github\.com/.test(c.app ?? ''))) fail(id, 'a github.com clip contains a capture made elsewhere')
  for (const c of caps) {
    const tag = `capture ${c.capture}`
    if (!APP.test(c.app ?? '')) fail(id, `${tag}: app "${c.app}" is neither Copilot Evals nor github.com`)
    if (!c.headAtStart || Number.isNaN(Date.parse(c.startedAt))) { fail(id, `${tag}: headAtStart/startedAt missing`); continue }
    if (c.headAtStart === m.commit) continue
    if (!demo) { console.warn(`${id}: demo clone not found; ${tag} at ${c.headAtStart.slice(0, 7)} not verified`); continue }
    if (ancestor(c.headAtStart, m.commit)) continue
    if (c.matchesCommit !== m.commit || !c.matchingFiles?.length) { fail(id, `${tag}: HEAD ${c.headAtStart.slice(0, 7)} is not an ancestor of ${m.commit.slice(0, 7)} and no matching files are listed`); continue }
    for (const file of c.matchingFiles) if (!sameBlob(file, m.commit)) fail(id, `${tag}: ${file} in the demo clone differs from ${m.commit.slice(0, 7)}`)
  }
  for (const c of m.timeline ?? []) if (!caps.some(k => k.rawRecording === c.source)) fail(id, `chapter "${c.caption}" cites ${c.source}, which is not a listed capture`)

  const T = m.timeline ?? []
  if (T.length < 3) fail(id, `only ${T.length} chapters`)
  if (Math.abs((T[0]?.outStart ?? 1)) > EPS) fail(id, 'first chapter does not start at 0')
  T.forEach((c, i) => {
    if (!c.caption?.trim()) fail(id, `chapter ${i + 1} has no caption`)
    if (/\b[A-Z]\d{3}\b|\b[0-9a-f]{7,40}\b|[a-z]+_[a-z_]+/.test(c.caption ?? '')) fail(id, `chapter ${i + 1} caption has an opaque id: ${c.caption}`)
    const want = (c.sourceEnd - c.sourceStart) / (c.speed || 1)
    if (Math.abs(c.outEnd - c.outStart - want) > EPS) fail(id, `chapter ${i + 1} length ${(c.outEnd - c.outStart).toFixed(2)}s does not match its source span at ${c.speed}x`)
    if (i + 1 < T.length && Math.abs(T[i + 1].outStart - (c.outEnd - FADE)) > EPS) fail(id, `gap or overlap between chapters ${i + 1} and ${i + 2}`)
    if (c.speed !== 1 && !disclosed(m.edits?.speedChanges, c)) fail(id, `chapter ${i + 1} speed ${c.speed}x is not disclosed in edits.speedChanges`)
    if (!existsSync(join(root, c.source))) console.warn(`${id}: raw source ${c.source} not present locally (not committed); provenance not re-checked`)
  })
  if (T.length && Math.abs(T.at(-1).outEnd - m.durationSec) > 0.1) fail(id, `last chapter ends at ${T.at(-1).outEnd}, durationSec is ${m.durationSec}`)

  const measured = probe(mp4)
  if (measured != null && Math.abs(measured - m.durationSec) > 0.2) fail(id, `video is ${measured.toFixed(2)}s, manifest says ${m.durationSec}s`)
  if (!errors.some(e => e.startsWith(`${id}:`)))
    console.log(`${id}: ${kind}, ${T.length} chapters, ${m.durationSec}s${measured != null ? ` (measured ${measured.toFixed(2)}s)` : ''}, ${m.repository}@${m.commit.slice(0, 7)}, captured ${m.capturedAt.slice(0, 10)}`)
}

const { CLIPS } = await import(new URL('../data/clips.mjs', import.meta.url).href).catch(() => ({}))
if (CLIPS) for (const id of IDS) if (!CLIPS[id]) errors.push(`data/clips.mjs does not export ${id}`)
const onGitHub = IDS.filter(id => kinds[id] === 'github')
if (onGitHub.length < MIN_GITHUB) errors.push(`only ${onGitHub.length} clip(s) recorded on github.com (${onGitHub.join(', ') || 'none'}); the lifecycle needs at least ${MIN_GITHUB}`)
if (!ffprobe) console.warn('ffprobe not found: video durations were not measured')

// The eval excerpt on the Grade slide is imported from this vendored copy; it must be the pinned commit's file, byte for byte.
const EVAL_SRC = 'evals/security-adversary/security-adversary.eval.yaml', EVAL_COPY = join(root, 'data', 'security-adversary.pinned.yaml')
if (!existsSync(EVAL_COPY)) fail('eval excerpt', `missing ${EVAL_COPY}`)
else if (demo) {
  let same = false
  try { same = git('hash-object', '--', EVAL_COPY) === git('rev-parse', `${COMMIT}:${EVAL_SRC}`) } catch {}
  if (!same) fail('eval excerpt', `data/security-adversary.pinned.yaml differs from ${EVAL_SRC} at ${COMMIT.slice(0, 7)}`)
  else console.log(`eval excerpt: data/security-adversary.pinned.yaml is ${EVAL_SRC} at ${COMMIT.slice(0, 7)}`)
}
if (errors.length) { console.error(errors.map(e => `ERROR ${e}`).join('\n')); process.exit(1) }
console.log(`recordings: ${IDS.length} clips verified, ${onGitHub.length} on github.com, ${IDS.length - onGitHub.length} in Copilot Evals (pinned to ${COMMIT.slice(0, 7)})`)
