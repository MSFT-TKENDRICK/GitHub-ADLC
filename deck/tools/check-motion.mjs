// Motion budget check for the deck's components, layouts and styles. Usage: node tools/check-motion.mjs
// UI responses (clicks, toggles, reveals, swaps) must finish in 300ms or less. Longer motion is allowed only for
// entrances seen once per slide and explanatory draws, each listed in ALLOW with its ceiling and reason.
// Also fails on transition: all, plain ease-in, scale(0) or any uniform scale below 0.8 (things should not grow from
// a dot), and motion without a reduced-motion fallback.
import {readFileSync,readdirSync} from 'node:fs'
import {join,relative} from 'node:path'

const ROOT=process.cwd()
const UI_MAX=300
const ALLOW=[
  {file:'styles/index.css',sel:'.rise',max:600,why:'slide entrance stagger, seen once per slide'},
  {file:'styles/index.css',sel:'.gh-rule',max:600,why:'slide entrance rule, seen once per slide'},
  {file:'layouts/cover.vue',sel:'.line',max:900,why:'cover: the loop draws once'},
  {file:'layouts/cover.vue',sel:'.node',max:600,why:'cover: steps land on the loop once'},
  {file:'layouts/section.vue',sel:'',max:600,why:'section opener entrance, five per talk'},
  {file:'components/LoopMap.vue',sel:'.base',max:700,why:'teaching entrance: the loop path draws once per slide'},
  {file:'components/LoopMap.vue',sel:'li.lit .node',max:450,why:'section strip: the current step arrives once'},
  {file:'components/LoopMap.vue',sel:'li',max:600,why:'teaching entrance: each step lands once per slide'},
  {file:'components/LoopMap.vue',sel:'.again',max:600,why:'teaching entrance: repeat arrow fades in once'},
  {file:'components/LoopMap.vue',sel:'.progress',max:600,why:'section strip: progress grows once on arrival'},
  {file:'components/AgentShare.vue',sel:'.bar',max:450,why:'thesis chart: bars grow once on mount'},
]
const files=[]
const walk=d=>{for(const e of readdirSync(join(ROOT,d),{withFileTypes:true})){const p=join(d,e.name);if(e.isDirectory())walk(p);else if(/\.(vue|css)$/.test(e.name))files.push(p)}}
for(const d of ['components','layouts','styles'])walk(d)
// Only check what the deck renders: components reachable from slides.md and the layouts.
const comp=Object.fromEntries(files.filter(f=>/^components[\\/]/.test(f)&&f.endsWith('.vue')).map(f=>[f.replace(/^components[\\/]|\.vue$/g,''),f]))
const used=new Set(),queue=[readFileSync(join(ROOT,'slides.md'),'utf8'),...files.filter(f=>!/^components[\\/]/.test(f)).map(f=>readFileSync(join(ROOT,f),'utf8'))]
while(queue.length){const t=queue.pop();for(const [n,f] of Object.entries(comp))if(!used.has(n)&&new RegExp(`<${n}[\\s/>]`).test(t)){used.add(n);queue.push(readFileSync(join(ROOT,f),'utf8'))}}
const skipped=Object.keys(comp).filter(n=>!used.has(n))
files.splice(0,files.length,...files.filter(f=>!/^components[\\/]/.test(f)||used.has(f.replace(/^components[\\/]|\.vue$/g,''))))

const problems=[],allowed=[]
const lineAt=(s,i)=>s.slice(0,i).split('\n').length
const stripParens=s=>{let t=s,prev;do{prev=t;t=t.replace(/\([^()]*\)/g,'')}while(t!==prev);return t}
function splitTop(s){const out=[];let depth=0,cur='';for(const ch of s){if(ch==='(')depth++;if(ch===')')depth--;if(ch===','&&!depth){out.push(cur);cur=''}else cur+=ch}out.push(cur);return out}
const ms=t=>{const m=t.match(/^(\d*\.?\d+)(ms|s)$/);return m?(m[2]==='s'?+m[1]*1000:+m[1]):null}

for(const f of files){
  const rel=relative(ROOT,f).replace(/\\/g,'/')
  const src=readFileSync(f,'utf8')
  const css=rel.endsWith('.vue')?[...src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m=>({text:m[1],at:m.index+m[0].indexOf(m[1])})):[{text:src,at:0}]
  let moves=false
  for(const {text,at} of css){
    for(const m of text.matchAll(/(?<![-\w])(transition|animation)(-duration)?\s*:\s*([^;}]+)/g)){
      const line=lineAt(src,at+m.index)
      const before=text.slice(0,m.index),open=before.lastIndexOf('{'),close=Math.max(before.lastIndexOf('}',open),before.lastIndexOf(';',open))
      const sel=before.slice(close+1,open).trim()
      const value=m[3].trim()
      if(/\bnone\b/.test(value)&&!/\d/.test(value))continue
      if(m[1]==='transition'&&/(^|,)\s*all\b/.test(value))problems.push(`${rel}:${line} transition: all (name the properties)  [${sel}]`)
      if(/\bease-in\b(?!-)/.test(value))problems.push(`${rel}:${line} ease-in on UI motion (use ease-out or a custom curve)  [${sel}]`)
      for(const item of splitTop(value)){
        const times=stripParens(item).split(/\s+/).map(ms).filter(v=>v!==null)
        const dur=m[2]?times[0]:times[0]
        if(dur==null||dur===0)continue
        if(!/linear/.test(item)||dur>150)moves=true
        if(dur<=UI_MAX)continue
        const ok=ALLOW.find(a=>a.file===rel&&(a.sel===''||sel.split(',').some(s=>s.includes(a.sel)))&&dur<=a.max)
        if(ok)allowed.push(`${rel}:${line} ${dur}ms  ${ok.why}`)
        else problems.push(`${rel}:${line} ${dur}ms exceeds the ${UI_MAX}ms UI budget  [${sel}]  ${item.trim()}`)
      }
    }
    for(const m of text.matchAll(/scale\(\s*0\s*[,)]/g))problems.push(`${rel}:${lineAt(src,at+m.index)} scale(0): start from 0.9 or more with opacity`)
    for(const m of text.matchAll(/(?<![\w-])scale\(\s*(\d*\.?\d+)\s*\)/g)){const v=+m[1];if(v>0&&v<0.8)problems.push(`${rel}:${lineAt(src,at+m.index)} scale(${m[1]}): too small a start; use 0.8 or more with opacity`)}
  }
  if(moves&&/(transform|translate|scale|clip-path|@keyframes)/.test(css.map(c=>c.text).join('\n'))&&!/prefers-reduced-motion/.test(src))
    problems.push(`${rel}: moves but has no prefers-reduced-motion fallback`)
}

console.log(`motion: ${files.length} rendered files checked (${skipped.length} unused components skipped); ${allowed.length} longer animations allowed by name`)
for(const a of allowed)console.log(`  allowed  ${a}`)
for(const p of problems)console.log(`  FAIL     ${p}`)
console.log(problems.length?`motion: ${problems.length} problem(s)`:'motion: passes')
process.exit(problems.length?1:0)
