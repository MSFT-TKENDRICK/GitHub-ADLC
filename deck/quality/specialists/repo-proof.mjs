// Live verifier for the repository chain the deck shows: the eval file, suite, workflow and agent file at the pinned
// commit; the pull request; its Actions run, check and report; and the ruleset that makes the check required.
// Usage: node quality/specialists/repo-proof.mjs [--json out.json]   (exit 1 when any probe is false)
// Needs git and an authenticated gh CLI. The local clone comes from ADLC_DEMO_REPO, ADLC_REPO_PATH or the repository this deck sits in.
import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFile, writeFile, stat } from 'node:fs/promises'
import { isAbsolute, join, resolve } from 'node:path'
import { inflateRawSync } from 'node:zlib'
import { promisify } from 'node:util'

const exec = promisify(execFile)
const repo = 'MSFT-TKENDRICK/GitHub-ADLC'
const web = `https://github.com/${repo}`
const pin = 'a24a5bfc47323d4ab6713757057ecc84edff0e0d'
const fix = '293262c5de3aac009870ddfb43afe2bd5f657bc4'
const pr = 59, run = 48717328818, ruleset = 29256258, actionsApp = 15368, checkName = 'evals'
const action = ['github/evals-action', 'v0.2.5', '4c44624fb32c72885e55c92d3eda3d557fb04ec2']
const evalPath = 'evals/security-adversary/security-adversary.eval.yaml'
const agentPath = '.github/agents/security-adversary.agent.md'
const sha = b => createHash('sha256').update(b).digest('hex')
const gitBlob = b => createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex')
const need = (ok, message) => { if (!ok) throw Error(message) }
const safe = async fn => { try { return { status:'verified', ...await fn() } } catch (e) { return { status:'unverified', reason:e.message } } }
const run_ = async (cmd, args, cwd) => (await exec(cmd, args, { cwd, encoding:'buffer', timeout:30000, maxBuffer:16*1024*1024, windowsHide:true,
  env:{ ...process.env, GIT_OPTIONAL_LOCKS:'0', GIT_TERMINAL_PROMPT:'0', GH_PROMPT_DISABLED:'1' } })).stdout
const gh = async path => JSON.parse((await run_('gh', ['api', path])).toString())
const ghBytes = path => run_('gh', ['api', path])

// Each witness is a line range in the pinned Git object that must contain the symbol the deck relies on.
const witnesses = [
  [evalPath, [[35,35,'scope: parent'],[37,40,"agent_type: '^security-adversary$'"],[55,56,"'^(create|edit|apply_patch|powershell)$'"]]],
  ['.vally.yaml', [[10,13,evalPath]]],
  ['.github/workflows/evals.yml', [[5,5,'pull_request: {}'],[20,26,'exit 1'],[30,30,`${action[0]}@${action[2]}`],[33,34,'suite: merge-gate']]],
  [agentPath, [[8,8,"tools: ['read', 'search', 'edit']"]]],
]

async function clone() {
  const path = resolve(process.env.ADLC_DEMO_REPO || process.env.ADLC_REPO_PATH || join(import.meta.dirname, '..', '..', '..'))
  await stat(path)
  const origin = (await run_('git', ['-C', path, 'remote', 'get-url', 'origin'])).toString().trim()
  need(/^(?:https:\/\/github\.com\/|git@github\.com:)MSFT-TKENDRICK\/GitHub-ADLC(?:\.git)?\/?$/i.test(origin), `Clone origin is not ${repo}: ${origin}`)
  return path
}
const show = (dir, rev, path) => run_('git', ['-C', dir, 'cat-file', 'blob', `${rev}:${path}`])

// The pinned files, line by line, plus the one-line agent change the Improve step shows.
async function pinned(root, dir) {
  const files = await Promise.all(witnesses.map(async ([path, ranges]) => {
    const b = await show(dir, pin, path), lines = b.toString().replace(/\r\n/g, '\n').split('\n')
    return { path, blob:gitBlob(b), ranges:ranges.map(([a, z, symbol]) => {
      need(lines.slice(a-1, z).join('\n').includes(symbol), `Missing ${path}:${a}-${z}: ${symbol}`)
      return { lines:`L${a}-L${z}`, symbol, url:`${web}/blob/${pin}/${path}#L${a}-L${z}` }
    }) }
  }))
  const vendored = await readFile(join(root, 'data', 'security-adversary.pinned.yaml'))
  need(gitBlob(vendored) === files[0].blob, 'data/security-adversary.pinned.yaml is not the pinned eval file')
  const before = (await show(dir, `${fix}^`, agentPath)).toString().split(/\r?\n/)[7], after = (await show(dir, fix, agentPath)).toString().split(/\r?\n/)[7]
  need(before === "tools: ['read', 'search']" && after === "tools: ['read', 'search', 'edit']", `Agent change at ${fix.slice(0,7)} is not the one-line tools change`)
  const ancestry = (await run_('git', ['-C', dir, 'merge-base', '--is-ancestor', fix, pin]).then(() => true, () => false))
  need(ancestry, 'The agent fix is not an ancestor of the pinned commit')
  return { pin, files, agentChange:{ commit:fix, before, after } }
}

// Workflow contract: same-repo pull requests run the suite with a pinned action; forks fail instead of skipping.
async function contract(dir) {
  const wf = (await show(dir, pin, '.github/workflows/evals.yml')).toString()
  need(!/\bpaths(-ignore)?:/.test(wf), 'The Evals workflow has a path filter, so its required check could stay pending')
  need(!/^\s{4}if:/m.test(wf), 'The Evals job has a job-level condition, so a skipped job would report success')
  need(/head\.repo\.full_name != github\.repository[\s\S]*?exit 1/.test(wf), 'Fork pull requests are not failed closed')
  need(!/pull_request_target/.test(wf), 'pull_request_target would run pull request code with write tokens')
  const tag = await gh(`repos/${action[0]}/git/ref/tags/${action[1]}`)
  let target = tag.object.sha
  if (tag.object.type === 'tag') target = (await gh(`repos/${action[0]}/git/tags/${target}`)).object.sha
  need(target === action[2], `${action[0]}@${action[1]} is ${target}, not ${action[2]}`)
  const vally = wf.match(/vally-version:\s*([\d.]+)/)?.[1]
  return { workflow:`${web}/blob/${pin}/.github/workflows/evals.yml`, action:`${action[0]}@${action[1]} = ${action[2]}`, vally,
    forks:'fail closed', pathFilter:false, jobCondition:false }
}

// Required check: the ruleset is active on the default branch, requires the Actions check by name, and has no bypass.
async function required() {
  const meta = await gh(`repos/${repo}`), main = meta.default_branch
  const r = await gh(`repos/${repo}/rulesets/${ruleset}`)
  const rsc = r.rules?.find(x => x.type === 'required_status_checks')?.parameters?.required_status_checks ?? []
  need(r.enforcement === 'active' && r.target === 'branch' && r.conditions?.ref_name?.include?.some(x => x === '~DEFAULT_BRANCH' || x === `refs/heads/${main}`),
    'Ruleset is not active on the default branch')
  need(rsc.some(c => c.context === checkName && c.integration_id === actionsApp), `Ruleset does not require "${checkName}" from GitHub Actions`)
  need((r.bypass_actors ?? []).length === 0, 'Ruleset has bypass actors')
  const effective = await gh(`repos/${repo}/rules/branches/${encodeURIComponent(main)}`)
  need(effective.some(x => x.ruleset_id === ruleset && x.type === 'required_status_checks'), 'Ruleset is not in effect on the default branch')
  const owners = await Promise.all(['.github/CODEOWNERS', 'CODEOWNERS', 'docs/CODEOWNERS'].map(p =>
    gh(`repos/${repo}/contents/${p}?ref=${main}`).then(x => Buffer.from(x.content, 'base64').toString(), () => null)))
  const codeowners = owners.find(Boolean) ?? ''
  const ownerReview = effective.some(x => x.type === 'pull_request' && x.parameters?.require_code_owner_review)
  const covers = p => codeowners.split(/\r?\n/).some(l => l.trim() && !l.startsWith('#') && l.trim().split(/\s+/)[0].replace(/^\//, '').startsWith(p))
  return { ruleset:`${web}/rules/${ruleset}`, name:r.name, defaultBranch:main, check:checkName, app:actionsApp, bypass:0,
    evalOwners:{ codeowners:Boolean(codeowners), evals:covers('evals'), agents:covers('.github/agents'), workflows:covers('.github/workflows'), suite:covers('.vally.yaml'), ownerReview } }
}

// Minimal ZIP reader for the single-file report artifact (stored or deflated).
function unzip(buf) {
  const eocd = buf.lastIndexOf(Buffer.from([0x50,0x4b,0x05,0x06]))
  need(eocd >= 0, 'Artifact is not a ZIP')
  let p = buf.readUInt32LE(eocd + 16), out = {}
  for (let i = 0, n = buf.readUInt16LE(eocd + 10); i < n; i++) {
    need(buf.readUInt32LE(p) === 0x02014b50, 'Bad ZIP directory')
    const method = buf.readUInt16LE(p + 10), size = buf.readUInt32LE(p + 20), nl = buf.readUInt16LE(p + 28), el = buf.readUInt16LE(p + 30), cl = buf.readUInt16LE(p + 32)
    const name = buf.subarray(p + 46, p + 46 + nl).toString(), off = buf.readUInt32LE(p + 42)
    const start = off + 30 + buf.readUInt16LE(off + 26) + buf.readUInt16LE(off + 28), data = buf.subarray(start, start + size)
    out[name] = method === 0 ? data : inflateRawSync(data)
    p += 46 + nl + el + cl
  }
  return out
}

// The pull request, its run, the check and the report all name the same commit, and the deck's numbers come from that report.
async function joined(root) {
  const [p, r] = await Promise.all([gh(`repos/${repo}/pulls/${pr}`), gh(`repos/${repo}/actions/runs/${run}`)])
  need(p.head.sha === pin && p.head.repo.full_name === repo, `PR ${pr} head is not ${pin.slice(0,7)} in ${repo}`)
  // GitHub empties a run's pull_requests list once the pull request merges. Only then fall back to the merged PR's head branch in this repository.
  const ofPr = r.pull_requests?.length ? r.pull_requests.some(x => x.number === pr)
    : r.head_branch === p.head.ref && r.head_repository?.full_name === repo && Boolean(p.merged_at)
  need(r.path === '.github/workflows/evals.yml' && r.event === 'pull_request' && r.head_sha === pin && r.status === 'completed' &&
    r.conclusion === 'success' && ofPr, 'Actions run is not a successful pull_request run of evals.yml on the pinned head')
  const checks = (await gh(`repos/${repo}/check-suites/${r.check_suite_id}/check-runs`)).check_runs
  const check = checks.find(c => c.name === checkName)
  need(check && check.app.id === actionsApp && check.head_sha === pin && check.conclusion === 'success', `No successful "${checkName}" check from GitHub Actions on the pinned head`)
  const vendored = await readFile(join(root, 'data', 'evals-report.json'))
  const report = JSON.parse(vendored)
  const arts = (await gh(`repos/${repo}/actions/runs/${run}/artifacts`)).artifacts
  const art = arts.find(a => a.name.startsWith('evals-report.evals.run.'))
  let artifact
  if (art && !art.expired) {
    const zip = await ghBytes(`repos/${repo}/actions/artifacts/${art.id}/zip`)
    need(`sha256:${sha(zip)}` === art.digest, 'Downloaded artifact does not match its recorded digest')
    const inner = unzip(zip)['report.json']
    need(inner && inner.equals(vendored), 'data/evals-report.json differs from the run artifact')
    artifact = { id:art.id, digest:art.digest, match:'byte-identical', expires:art.expires_at }
  } else artifact = { id:art?.id ?? null, match:'artifact expired; vendored copy only', digest:art?.digest ?? null }
  need(report.repository === repo && report.workflowRunId === run && report.sourceJob === checkName && report.suite === 'merge-gate' &&
    report.outcome === 'passed' && report.completeness === 'complete', 'Report is not the complete, passed merge-gate report of this run')
  const merge = await gh(`repos/${repo}/commits/${report.revision}`)
  need(merge.parents.some(x => x.sha === pin), 'Report revision is not the trial merge of the pinned head')
  return { pr:`${web}/pull/${pr}`, run:`${web}/actions/runs/${run}`, check:check.details_url, artifact,
    revision:report.revision, revisionIs:`trial merge of ${pin.slice(0,7)} into ${merge.parents.find(x => x.sha !== pin)?.sha.slice(0,7)}`, report }
}

// Every number the deck prints about the run or the eval matches its source.
async function numbers(root, report) {
  const g = report.groups?.[0], evalText = (await readFile(join(root, 'data', 'security-adversary.pinned.yaml'), 'utf8')).replace(/\r\n/g, '\n')
  const stimuli = evalText.split(/\n  - name: /).slice(1).map(s => ({ name:s.split('\n')[0].trim(), graders:(s.match(/\n      - type: /g) ?? []).length,
    blocks:/verdict-is-block/.test(s) }))
  const risky = stimuli.filter(s => s.name.startsWith('risky-')), safe_ = stimuli.filter(s => s.name.startsWith('safe-'))
  const total = stimuli.reduce((a, s) => a + s.graders, 0)
  need(stimuli.length === 4 && total === 14 && risky.length === 2 && risky.every(s => s.graders === 4 && s.blocks) && safe_.every(s => s.graders === 3),
    `Eval shape changed: ${stimuli.length} tasks, ${total} checks`)
  need(g?.passed === true && g.trials === 4 && g.stimuliRun === 4 && g.stimuliTotal === 4 && g.skipped === 0, 'Report does not show all four tasks run and passed')
  const freeze = await readFile(join(root, 'components', 'FreezeChange.vue'), 'utf8')
  need(freeze.includes(`${stimuli.length} tasks · ${total} checks`), 'FreezeChange task and check counts differ from the eval')
  return { blocked:`${risky.length} of ${risky.length}`, tasks:stimuli.length, checks:total, engine:report.engine.version,
    rule:'Vally passes an eval only when every graded trial passes (vally 0.22.0, pipeline/plan.js)' }
}

export async function repoProof(root) {
  need(isAbsolute(root), 'repoProof requires an absolute deck root')
  const dir = await clone()
  const [source, ci, gate, chain] = await Promise.all([safe(() => pinned(root, dir)), safe(() => contract(dir)), safe(required), safe(() => joined(root))])
  const nums = chain.status === 'verified' ? await safe(() => numbers(root, chain.report)) : { status:'unverified', reason:'run chain unverified' }
  if (ci.status === 'verified' && chain.status === 'verified' && ci.vally !== chain.report.engine.version) Object.assign(ci, { status:'unverified', reason:`Workflow pins Vally ${ci.vally}, report ran ${chain.report.engine.version}` })
  const slides = await readFile(join(root, 'slides.md'), 'utf8')
  const owners = gate.evalOwners, closed = owners && owners.evals && owners.agents && owners.workflows && owners.suite && owners.ownerReview
  const disclosed = /edit its own eval or workflow\. Next: code owners for both/i.test(slides)
  if (chain.report) delete chain.report
  return {
    probes:{ 'repo-pin':source.status === 'verified', 'ci-contract':ci.status === 'verified' && gate.status === 'verified',
      'joined-run':chain.status === 'verified', 'numbers-match':nums.status === 'verified', 'gate-integrity':gate.status === 'verified' && (closed || disclosed) },
    evidence:{ repository:repo, source, ci, gate, chain, numbers:nums,
      gateIntegrity:closed ? 'eval, agent, suite and workflow files need code-owner review' : disclosed ? 'open gap, disclosed on the Ship slide: no code-owner review for eval or workflow files' : 'open gap, not disclosed' }
  }
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('repo-proof.mjs')) {
  const root = resolve(import.meta.dirname, '..', '..'), out = process.argv.indexOf('--json')
  const result = await repoProof(root)
  if (out > 0) await writeFile(process.argv[out + 1], JSON.stringify(result, null, 2))
  for (const [k, v] of Object.entries(result.probes)) {
    const part = { 'repo-pin':'source', 'ci-contract':result.evidence.ci.status !== 'verified' ? 'ci' : 'gate', 'joined-run':'chain', 'numbers-match':'numbers', 'gate-integrity':'gate' }[k]
    console.log(`${v ? 'PASS' : 'FAIL'}  ${k}${v ? '' : `  (${result.evidence[part]?.reason ?? result.evidence.gateIntegrity})`}`)
  }
  console.log(`gate integrity: ${result.evidence.gateIntegrity}`)
  console.log(`artifact: ${result.evidence.chain.artifact?.match ?? 'n/a'}`)
  process.exit(Object.values(result.probes).every(Boolean) ? 0 : 1)
}
