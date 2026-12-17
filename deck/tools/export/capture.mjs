// Renders every slide of the built deck in export mode and records what PowerPoint needs to rebuild the interactions:
// the video area on demo slides, each source link's box, the slide title and its visible text.
// Usage (from the deck root, with dist served): node tools/export/capture.mjs [baseUrl] [outDir]
import {chromium} from 'playwright-chromium'
import {load} from '@slidev/parser/fs'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'

const [base='http://127.0.0.1:43193/',out='exports/frames']=process.argv.slice(2)
mkdirSync(out,{recursive:true})
const deck=await load(process.cwd(),'slides.md')
const browser=await chromium.launch()
const page=await (await browser.newContext({viewport:{width:1280,height:720},deviceScaleFactor:2,reducedMotion:'reduce'})).newPage()
const errors=[]
page.on('pageerror',e=>{if(!/Wake Lock/i.test(e.message))errors.push(e.message)})

const problems=[],slides=[]
for(const [i,s] of deck.slides.entries()){
  const n=i+1,fm=s.frontmatter,layout=fm.layout??'default'
  // Builds end in their fullest state: the last click shows every layer and the revealed answer.
  // exportClicks overrides it: 0 for a spotlight build (one part lit, the rest dimmed), whose click 0 is all lit;
  // a list such as [0, 1] for a two-state toggle, so a reader sees both states, one slide each.
  const states=fm.exportClicks!=null?[fm.exportClicks].flat().map(Number):[layout==='demo'?0:Number(fm.clicks??0)]
  for(const [part,clicks] of states.entries()){
  await page.goto(`${base}?export#/${n}?clicks=${clicks}`)
  const sel=`#slideshow .slidev-page-${n}`
  await page.waitForSelector(sel,{state:'visible'})
  await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(im=>im.complete?0:new Promise(r=>{im.onload=im.onerror=r})))})
  await page.waitForTimeout(900)
  const info=await page.locator(sel).evaluate((root,layout)=>{
    const r0=root.getBoundingClientRect()
    const rel=e=>{const r=e.getBoundingClientRect();return {x:(r.left-r0.left)/r0.width,y:(r.top-r0.top)/r0.height,w:r.width/r0.width,h:r.height/r0.height}}
    const label=e=>(e.getAttribute('aria-label')||e.textContent||'').replace(/\s+/g,' ').trim()
    const links=[...root.querySelectorAll('sup.cite[data-url],a[href^="http"]')].map(e=>({url:e.dataset.url||e.href,label:label(e),...rel(e)}))
    const video=[...root.querySelectorAll('[data-video]')].map(e=>({clip:e.dataset.clip,...rel(e)}))
    const txt=e=>e?.innerText.replace(/\s+/g,' ').trim()??''
    const heading=layout==='section'?`${txt(root.querySelector('.part'))}: ${txt(root.querySelector('h1'))}`.replace(/\s*\/\s*/g,', '):txt(root.querySelector('h1,h2'))
    // Export-mode layout guards: the step list and title must not run into each other or the footer.
    const steps=root.querySelector('.steps'),h1=root.querySelector('h1'),fig=root.querySelector('.rx')
    const guard=[]
    if(steps&&steps.getBoundingClientRect().bottom-r0.top>656)guard.push(`steps end at ${Math.round(steps.getBoundingClientRect().bottom-r0.top)}px`)
    if(h1&&fig&&h1.getBoundingClientRect().bottom>fig.getBoundingClientRect().top-8)guard.push('title runs into the recording')
    const list=layout==='sources'&&root.querySelector('ol')
    if(list&&(list.scrollWidth>list.clientWidth+1||list.getBoundingClientRect().bottom-r0.top>656))guard.push('sources overflow')
    const state=txt(root.querySelector('.toggle button.on'))
    return {links,video,heading,state,text:root.innerText.replace(/[ \t]+/g,' ').replace(/\n\s*\n+/g,'\n').trim(),guard}
  },layout)
  const file=join(out,`slide-${String(n).padStart(2,'0')}${part?String.fromCharCode(97+part):''}.png`)
  await page.locator(sel).screenshot({path:file})
  if(info.guard.length)problems.push(`slide ${n}: ${info.guard.join('; ')}`)
  if(layout==='demo'&&info.video.length!==1)problems.push(`slide ${n}: expected one video area, found ${info.video.length}`)
  const clip=info.video[0]?.clip?JSON.parse(readFileSync(`public/ide/${info.video[0].clip}.json`,'utf8')):null
  slides.push({n,part,state:states.length>1?info.state:'',layout,clicks,title:fm.title||info.heading,image:file,text:info.text,note:(s.note||'').trim(),links:info.links,
    video:info.video.map(v=>({...v,file:`public/ide/${v.clip}.mp4`,poster:`public/ide/${v.clip}.png`,
      steps:clip.timeline.map(c=>({t:c.outStart,end:c.outEnd,caption:c.caption})),durationSec:clip.durationSec,disclosure:clip.disclosure,limits:clip.limits,pill:clip.pill}))})
  console.log(`${String(n).padStart(2)}${part?String.fromCharCode(97+part):' '} ${layout.padEnd(8)} clicks=${clicks} links=${info.links.length} video=${info.video.length} ${info.state?`[${info.state}] `:''}${(fm.title||info.heading).slice(0,60)}`)
  }
}
await browser.close()
// The sources slide must list exactly the sources the other slides cite.
const cited=new Set(slides.filter(s=>s.layout!=='sources').flatMap(s=>s.links.map(l=>l.url)))
const listed=new Set(slides.filter(s=>s.layout==='sources').flatMap(s=>s.links.map(l=>l.url)))
for(const u of cited)if(!listed.has(u))problems.push(`cited on a slide, missing from the sources slide: ${u}`)
for(const u of listed)if(!cited.has(u))problems.push(`on the sources slide, cited on no slide: ${u}`)
if(errors.length)problems.push(...errors.map(e=>`page error: ${e}`))
if(problems.length){console.error('FAIL\n'+problems.join('\n'));process.exit(1)}
writeFileSync(join(out,'manifest.json'),JSON.stringify({title:deck.slides[0].frontmatter.title,slides},null,1))
console.log(`captured ${slides.length} slides to ${out}`)
