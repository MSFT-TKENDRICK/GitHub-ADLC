// Content audit: measures what a first-time attendee actually sees on every slide and click state.
// Usage: node quality/content/audit.mjs <deck-url> <fresh-output-folder> [deck-dir]
// Fails closed: a probe that cannot be measured is recorded as false with the reason.
import {chromium} from 'playwright-chromium'
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {createHash,randomUUID} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'

const [url,outArg,deckArg='.']=process.argv.slice(2)
if(!url||!outArg||!process.env.VALLY_ENTRY)throw Error('Usage: VALLY_ENTRY=... node audit.mjs <deck-url> <fresh-output> [deck-dir]')
const out=resolve(outArg),deck=resolve(deckArg),here=import.meta.dirname
if(existsSync(join(out,'grades.jsonl')))throw Error('Output folder must be fresh')
mkdirSync(join(out,'frames'),{recursive:true})
const read=f=>readFileSync(join(here,f),'utf8'),json=f=>JSON.parse(read(f))
const terms=json('terms.json'),lenses=Object.fromEntries(['comprehension','economy','demo','flow','framework','platform'].map(id=>[id,json(`${id}.json`)]))
const {CLAIMS}=await import(pathToFileURL(join(resolve(deckArg),'data/claims.mjs')).href)
const claimByN=Object.fromEntries(Object.values(CLAIMS).map(c=>[c.n,c]))
const B=lenses.economy.budgets
const words=s=>(s.match(/[\p{L}\p{N}][\p{L}\p{N}'’.\-/]*/gu)||[]).length

// Frontmatter from slides.md: time and beat per slide, in order.
const md=readFileSync(join(deck,'slides.md'),'utf8').replace(/\r\n/g,'\n')
const fm=[...md.matchAll(/(?:^|\n)---\n([\s\S]*?)\n---\n/g)].map(m=>m[1]).filter(b=>/^(?:layout|theme|title|eyebrow|time|beat|clicks):/m.test(b))
const times=fm.map(b=>Number(b.match(/^time:\s*([\d.]+)/m)?.[1]??0))

const browser=await chromium.launch()
const states=[],errors=[]
try{
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  page.on('pageerror',e=>{if(!/Wake Lock/.test(e.message))errors.push(e.message)})
  await page.goto(new URL('#/1',url).href);await page.waitForSelector('#slideshow .slidev-page-1')
  await page.evaluate(()=>document.fonts.ready)
  const total=Math.max(fm.length,await page.evaluate(()=>window.__slidev__?.nav?.total??0))
  for(let n=1;n<=total;n++){
    await page.goto(new URL(`#/${n}`,url).href);await page.waitForSelector(`#slideshow .slidev-page-${n}`);await page.waitForTimeout(700)
    for(let k=0;k<12;k++){
      await page.mouse.move(1279,719);await page.waitForTimeout(900)
      const id=`p${String(n).padStart(2,'0')}-c${k}`
      const s=await page.evaluate(({n})=>{
        const root=document.querySelector(`#slideshow .slidev-page-${n}`),slide=root.getBoundingClientRect(),scale=slide.width/1280
        const shown=el=>{for(let e=el;e&&e!==root.parentElement;e=e.parentElement){const c=getComputedStyle(e);if(c.display==='none'||c.visibility==='hidden'||+c.opacity<0.05)return false}return true}
        const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[]
        while(walker.nextNode()){const t=walker.currentNode,txt=t.textContent.replace(/\s+/g,' ').trim();if(!txt)continue
          const el=t.parentElement;if(!el||!shown(el)||el.closest('.gh-frame,[data-chrome],.slidev-nav'))continue
          const r=document.createRange();r.selectNodeContents(t);const rects=[...r.getClientRects()].filter(x=>x.width>0&&x.height>0);if(!rects.length)continue
          const kind=el.closest('h1')?'headline':el.closest('.kicker,.eyebrow,.part,[data-eyebrow]')?'eyebrow':el.closest('button,[role=slider],a.action,label,[data-control]')?'control':el.closest('[data-code]')?'code':el.closest('svg,[data-label]')?'label':'body'
          const block=el.closest('p,li,blockquote,pre,figcaption,dd,td,th,h2,h3,h4,h5,small,div')
          const rf=el.closest('[data-ref]'),ref=!!rf&&rf.textContent.replace(/(?:PR\s*)?#\d+/g,' ').split(/\s+/).filter(w=>/[A-Za-z]{2,}/.test(w)).length>=3
          nodes.push({txt,kind,ref,block:block?[...root.querySelectorAll('*')].indexOf(block):-1,rects:rects.map(x=>[(x.left-slide.left)/scale,(x.top-slide.top)/scale,(x.right-slide.left)/scale,(x.bottom-slide.top)/scale])})}
        const layout=root.querySelector('.slidev-layout'),cls=layout?.className??''
        const visuals=[...root.querySelectorAll('figure,video,img,canvas,svg[role=img],[data-visual]')].filter(e=>shown(e)&&!e.closest('.gh-frame')).map(e=>{const r=e.getBoundingClientRect();return {tag:e.tagName.toLowerCase(),box:[(r.left-slide.left)/scale,(r.top-slide.top)/scale,(r.right-slide.left)/scale,(r.bottom-slide.top)/scale],
          tagged:!!e.closest('figure')?.querySelector('[data-provenance-tag]')&&/\b(real|recorded|live|illustrat|example|hypothetical|simulated)/i.test(e.closest('figure').querySelector('[data-provenance-tag]').textContent)}}).filter(v=>(v.box[2]-v.box[0])*(v.box[3]-v.box[1])>1280*720*0.03)
        const h1=root.querySelector('h1'),hb=h1?.getBoundingClientRect()
        const videos=[...root.querySelectorAll('video')].filter(shown).map(v=>{const box=v.closest('[data-recording]')
          return {src:v.currentSrc||v.getAttribute('src'),provenance:v.dataset.provenance??box?.dataset.provenance??null,steps:box?[...box.querySelectorAll('[data-t]')].filter(shown).map(x=>+x.dataset.t):[]}})
        return {layout:cls,beat:layout?.dataset.beat??root.querySelector('[data-beat]')?.dataset.beat??null,
          headTop:hb?(hb.bottom-slide.top)/scale:null,nodes,visuals,videos,
          topics:[...root.querySelectorAll('[data-topic]')].filter(shown).map(e=>e.dataset.topic),
          stages:[...root.querySelectorAll('[data-stage]')].filter(shown).map(e=>({name:e.dataset.stage,surfaces:[...e.querySelectorAll('[data-surface]')].filter(shown).length})),
          dfn:[...root.querySelectorAll('dfn')].filter(shown).map(d=>d.textContent.trim()),
          cites:[...root.querySelectorAll('sup.cite')].filter(shown).map(e=>parseInt(e.textContent,10)).filter(Number.isFinite),
          code:[...root.querySelectorAll('[data-code]')].filter(shown).map(e=>({src:e.dataset.evalSource??e.dataset.source??null,rows:[...e.querySelectorAll('.ln')].map(l=>[+l.querySelector('.no')?.textContent,l.querySelector('.tx')?.textContent??''])})),
          objective:[...root.querySelectorAll('[data-objective],p')].filter(shown).map(d=>d.textContent.replace(/\s+/g,' ').trim())}
      },{n})
      s.id=id;s.page=n;s.click=k
      await page.locator(`#slideshow .slidev-page-${n}`).screenshot({path:join(out,'frames',`${id}.png`)})
      states.push(s)
      const before=await page.evaluate(()=>location.hash)
      await page.keyboard.press('ArrowRight');await page.waitForTimeout(250)
      const after=await page.evaluate(()=>location.hash)
      if(after.split('?')[0]!==before.split('?')[0]||after===before)break
    }
  }
}finally{await browser.close()}

// ---------- measurements ----------
const v={}
const known=terms.known.map(k=>k.toLowerCase())
const text=s=>s.nodes.map(x=>x.txt).join(' ')
const isLesson=s=>/\blesson\b|\bdemo\b/.test(s.layout)
for(const s of states){
  const body=s.nodes.filter(x=>x.kind==='body'),head=s.nodes.filter(x=>x.kind==='headline')
  s.m={headlineWords:words(head.map(x=>x.txt).join(' ')),bodyWords:words(body.map(x=>x.txt).join(' ')),textBlocks:new Set(body.map(x=>x.block)).size}
  // Code is exempt: it must show exact identifiers. The code-matches-source probe proves it is the real file instead.
  const prose=s.nodes.filter(x=>x.kind!=='code').map(x=>x.txt).join(' ')
  // A pull request or issue number passes only inside a [data-ref] element that also says what it is, in three or more words.
  const proseNoRef=s.nodes.filter(x=>x.kind!=='code'&&!x.ref).map(x=>x.txt).join(' ')
  s.m.opaque=terms.opaque.flatMap(o=>[...(o.exemptInRef?proseNoRef:prose).matchAll(new RegExp(o.pattern,'g'))].map(m=>`${o.name}: ${m[0].trim()}`))
  const edge=40;s.m.edgeHits=s.nodes.flatMap(x=>x.rects.filter(r=>r[0]<edge||r[1]<edge-12||r[2]>1280-edge||r[3]>720-edge).map(()=>x.txt.slice(0,40)))
  if(isLesson(s)){
    const top=Math.max(s.headTop??140,120),area=[72,top,1208,656],cells=[];let hit=0
    for(let x=area[0];x<area[2];x+=16)for(let y=area[1];y<area[3];y+=16){cells.push(1);if(s.visuals.some(q=>x>=q.box[0]&&x<=q.box[2]&&y>=q.box[1]&&y<=q.box[3]))hit++}
    s.m.visualShare=cells.length?hit/cells.length:0
    s.m.untagged=s.visuals.filter(q=>!q.tagged).map(q=>q.tag)
  }
}
// Terms: first use must not precede first on-screen definition.
const seen=new Set(),termIssues=[]
for(const s of states){
  for(const d of s.dfn)for(const t of terms.defineBeforeUse)if(new RegExp(t.pattern,'i').test(d))seen.add(t.term)
  for(const t of terms.defineBeforeUse){if(seen.has(t.term))continue
    const hit=text(s).match(new RegExp(t.pattern,'i'));if(hit)termIssues.push(`${s.id}: "${hit[0]}" used before definition`)}
  for(const t of terms.defineBeforeUse)if(text(s).match(new RegExp(t.pattern,'i')))seen.add(t.term)
}
// Chapters by section layout.
const chapters=[];let cur=null
for(const s of states){if(/\bsection\b/.test(s.layout)&&s.click===0){cur={start:s.page,states:[]};chapters.push(cur)}else if(cur)cur.states.push(s)}
const recordingChecks=[]
async function inspectVideo(src,prov){
  const r={src,prov:null,ok:false,why:[]}
  try{
    const pj=await (await fetch(new URL(prov,url))).json();r.prov=pj
    const need=['captureMethod','app','repository','commit','actions','capturedAt','durationSec']
    for(const k of need)if(pj[k]==null)r.why.push(`provenance missing ${k}`)
    // A headless capture of the real panel is allowed only when the clip says so, including the drawn-in pointer.
    const said=(pj.disclosure??[]).join(' ')
    const headless=/^playwright-headless/.test(pj.captureMethod??'')&&/headless/i.test(said)&&/pointer/i.test(said)
    if(!/^desktop-ffmpeg/.test(pj.captureMethod??'')&&!headless)r.why.push('capture method is neither a desktop capture nor a disclosed headless capture')
    // Two kinds of demo: the Copilot Evals panel, and the sample repository on github.com. The pill must say which.
    const kind=/Copilot Evals/.test(pj.app??'')?'evals':/^github\.com/.test(pj.app??'')?'github':null;r.kind=kind
    if(!kind)r.why.push('app is neither GitHub Copilot Evals nor github.com')
    if(kind==='evals'&&!/^Recorded in Copilot Evals/.test(pj.pill??''))r.why.push('pill does not say Recorded in Copilot Evals')
    if(kind==='github'&&!/^Recorded on GitHub/.test(pj.pill??''))r.why.push('pill does not say Recorded on GitHub')
    // Seconds of footage per surface, from the chapter list and the app each capture was made in.
    const capApp=Object.fromEntries((pj.captures??[]).map(c=>[c.rawRecording,c.app??'']));r.secs={evals:0,github:0}
    for(const c of pj.timeline??[]){const a=capApp[c.source]??'',d=Math.max(0,c.outEnd-c.outStart);if(/Copilot Evals/.test(a))r.secs.evals+=d;else if(/^github\.com/.test(a))r.secs.github+=d}
    if(pj.repository!=='MSFT-TKENDRICK/GitHub-ADLC')r.why.push('wrong repository')
    if(!/^[0-9a-f]{40}$/.test(pj.commit??''))r.why.push('commit is not a full SHA')
    if(!(pj.actions?.length>=3))r.why.push('fewer than three recorded actions')
    if(!(pj.durationSec>=15&&pj.durationSec<=180))r.why.push('duration outside 15-180s')
    const file=join(tmpdir(),`audit-${randomUUID()}.mp4`);writeFileSync(file,Buffer.from(await (await fetch(new URL(src,url))).arrayBuffer()))
    const probe=spawnSync('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=width,height:format=duration','-of','json',file],{encoding:'utf8'})
    const meta=JSON.parse(probe.stdout||'{}'),w=meta.streams?.[0]?.width,dur=+meta.format?.duration
    r.width=w;r.duration=dur
    if(!(w>=1280))r.why.push('width under 1280px')
    const frames=spawnSync('ffmpeg',['-v','error','-i',file,'-vf',`fps=8/${Math.max(dur,1)},scale=64:36,format=gray`,'-f','rawvideo','-'],{maxBuffer:1e7})
    const buf=frames.stdout,size=64*36,count=Math.floor(buf.length/size),diffs=[]
    for(let i=1;i<count;i++){let d=0;for(let j=0;j<size;j++)d+=Math.abs(buf[i*size+j]-buf[(i-1)*size+j]);diffs.push(d/size)}
    r.diffs=diffs.map(d=>+d.toFixed(2))
    if(diffs.filter(d=>d>2).length<3)r.why.push('fewer than three visible changes across the recording')
    r.ok=!r.why.length
  }catch(e){r.why.push(String(e.message))}
  return r
}
// The opening (before the first section) is checked too when it has a recording.
const firstPage=chapters[0]?.start??Infinity,openingStates=states.filter(s=>s.page<firstPage)
const groups=[...(openingStates.some(s=>s.videos.length)?[{start:0,states:openingStates}]:[]),...chapters],seenVideo=new Map()
for(const c of groups){
  const vids=c.states.flatMap(s=>s.videos.map(x=>({...x,state:s.id})))
  const withProv=vids.filter(x=>x.provenance)
  const inspected=[];for(const x of withProv){if(!seenVideo.has(x.src))seenVideo.set(x.src,await inspectVideo(x.src,x.provenance));inspected.push({...seenVideo.get(x.src),steps:x.steps,state:x.state})}
  recordingChecks.push({chapter:c.start,videos:vids.length,inspected})
}
const lesson=states.filter(isLesson)
const beatsOk=chapters.length>0&&chapters.every(c=>{const order=['statement','rationale','demo','check'],b=[...new Set(c.states.filter(s=>s.click===0).map(s=>s.beat).filter(Boolean))]
  return order.every(o=>b.includes(o))&&order.every((o,i)=>i===0||b.indexOf(o)>b.indexOf(order[i-1]))})
const opening=states.filter(s=>s.page<=2).flatMap(s=>s.objective)

v['no-opaque-ids']=states.every(s=>!s.m.opaque.length)
v['terms-defined']=termIssues.length===0
v['real-or-illustrative-labels']=lesson.length>0&&lesson.every(s=>!s.m.untagged.length)
v['word-budget']=states.every(s=>s.m.headlineWords<=B.headlineWords&&(isLesson(s)?s.m.bodyWords<=B.bodyWords&&s.m.textBlocks<=B.textBlocks:s.m.bodyWords<=B.coverWords))
v['visual-share']=lesson.length>0&&lesson.every(s=>s.m.visualShare>=B.visualShareLesson)
v['edge-clearance']=states.every(s=>!s.m.edgeHits.length)
v['section-recordings']=chapters.length>0&&recordingChecks.every(c=>c.inspected.length>0)
v['recording-provenance']=recordingChecks.length>0&&recordingChecks.every(c=>c.inspected.length&&c.inspected.every(i=>!i.why.some(w=>/provenance|capture|app|pill|repository|commit|actions|duration/.test(w))))
v['recording-motion']=recordingChecks.length>0&&recordingChecks.every(c=>c.inspected.length&&c.inspected.every(i=>i.diffs&&!i.why.some(w=>/visible changes|width/.test(w))))
v['recording-captions']=recordingChecks.length>0&&recordingChecks.every(c=>c.inspected.length&&c.inspected.every(i=>i.steps.length>=3&&i.steps.every(t=>t>=0&&t<=(i.duration??0))))
v['objective-on-opening']=opening.some(o=>/\b(you can|you will|by the end)\b/i.test(o)&&words(o)<=30)
v['section-beats']=beatsOk
v['time-budget']=times.reduce((a,b)=>a+b,0)===40
// Framework: the Measure and Gate chapters must cite GitHub's Well-Architected Framework on screen, in their statement.
const wafCited=c=>c&&c.states.some(s=>s.beat==='statement'&&s.cites.some(n=>/github\/github-well-architected\/blob\/[0-9a-f]{40}\/.+#L\d+/.test(claimByN[n]?.url??'')))
v['framework-cited']=chapters.length>=2&&wafCited(chapters[0])&&wafCited(chapters[1])
// Code on a slide must be the real file, line for line (only shared leading spaces may be trimmed).
const codeIssues=[]
for(const s of states)for(const c of s.code){
  const file=c.src&&join(deck,'data',c.src.split('#')[0].split('/').pop())
  if(!file||!existsSync(file)){codeIssues.push(`${s.id}: code without a vendored source (${c.src})`);continue}
  const lines=readFileSync(file,'utf8').replace(/\r\n/g,'\n').split('\n')
  for(const [n,t] of c.rows){const l=lines[n-1]??'';if(!t||!l.endsWith(t)||l.slice(0,l.length-t.length).trim())codeIssues.push(`${s.id}: line ${n} differs from ${c.src}`)}
}
const shownCode=states.filter(s=>s.code.length)
v['code-matches-source']=shownCode.length>0&&codeIssues.length===0
// The demos are Copilot Evals and GitHub, not this repo's own command line.
const cliHits=states.flatMap(s=>(text(s).match(/\badlc (?:run|qualify|gate|evidence)\b|Recorded in VS Code|Repo scripts|evidence score/gi)??[]).map(m=>`${s.id}: ${m}`))
v['no-repo-cli-demo']=cliHits.length===0
// Platform: the talk is the software lifecycle on GitHub; Copilot Evals is one tool inside it, not the subject.
const STAGE=/^(Plan|Build|Review|Improve|Operate|Ship|Deliver|Test|Deploy)$/,EVALS=/Copilot Evals|Vally/i
const mapStates=openingStates.filter(s=>new Set(s.stages.filter(x=>STAGE.test(x.name)&&x.surfaces>0).map(x=>x.name)).size>=5&&s.cites.length>0)
const earlyEvals=openingStates.filter(s=>EVALS.test(text(s))).map(s=>s.id)
v['thesis-first']=mapStates.length>0&&earlyEvals.length===0
const stageOf=c=>states.find(s=>s.page===c.start&&s.click===0)?.stages.map(x=>x.name).find(n=>STAGE.test(n))??null
const stageList=chapters.map(stageOf)
v['stage-named']=chapters.length>=5&&stageList.every(Boolean)&&new Set(stageList).size===stageList.length&&stageList[0]==='Plan'
const perChapter=recordingChecks.filter(c=>c.chapter>0).map(c=>({chapter:c.chapter,github:Math.max(0,...c.inspected.filter(i=>i.ok).map(i=>i.secs?.github??0))}))
v['platform-demo-per-section']=chapters.length>0&&perChapter.length===chapters.length&&perChapter.every(c=>c.github>=15)
const clipsShown=[...seenVideo.values()],evSec=clipsShown.reduce((a,i)=>a+(i.secs?.evals??0),0),ghSec=clipsShown.reduce((a,i)=>a+(i.secs?.github??0),0)
v['evals-demo-share']=evSec+ghSec>0&&evSec/(evSec+ghSec)<=0.5
const lessonFirst=lesson.filter(s=>s.click===0),evalsLessons=lessonFirst.filter(s=>EVALS.test(text(s))||(s.topics??[]).includes('evals'))
v['evals-lesson-share']=lessonFirst.length>0&&evalsLessons.length/lessonFirst.length<=0.35
if(errors.length)for(const k of Object.keys(v))v[k]=false

// ---------- report and Vally receipts ----------
const failing={
  'no-opaque-ids':states.filter(s=>s.m.opaque.length).map(s=>`${s.id}: ${[...new Set(s.m.opaque)].join(', ')}`),
  'terms-defined':termIssues,
  'real-or-illustrative-labels':lesson.filter(s=>s.m.untagged.length).map(s=>`${s.id}: ${s.m.untagged.join(',')}`),
  'word-budget':states.filter(s=>s.m.headlineWords>B.headlineWords||s.m.bodyWords>(isLesson(s)?B.bodyWords:B.coverWords)||(isLesson(s)&&s.m.textBlocks>B.textBlocks)).map(s=>`${s.id}: headline ${s.m.headlineWords}w, body ${s.m.bodyWords}w, ${s.m.textBlocks} blocks`),
  'visual-share':lesson.filter(s=>s.m.visualShare<B.visualShareLesson).map(s=>`${s.id}: ${(s.m.visualShare*100).toFixed(0)}%`),
  'edge-clearance':states.filter(s=>s.m.edgeHits.length).map(s=>`${s.id}: ${s.m.edgeHits.slice(0,2).join(' | ')}`),
  'section-recordings':recordingChecks.filter(c=>!c.inspected.length).map(c=>`chapter at page ${c.chapter}: ${c.videos} video(s), none with provenance`),
  'recording-provenance':recordingChecks.flatMap(c=>c.inspected.filter(i=>i.why.length).map(i=>`${i.state} ${i.src}: ${i.why.join('; ')}`)),
  'section-beats':chapters.map(c=>`chapter at page ${c.start}: ${[...new Set(c.states.filter(s=>s.click===0).map(s=>s.beat??'none'))].join(' > ')}`),
  'time-budget':[`total ${times.reduce((a,b)=>a+b,0)} min`],
  'framework-cited':chapters.slice(0,2).map(c=>`chapter at page ${c.start}: statement cites ${[...new Set(c.states.filter(s=>s.beat==='statement').flatMap(s=>s.cites))].join(',')||'none'}`),
  'code-matches-source':shownCode.length?codeIssues:['no code shown from a source file'],
  'no-repo-cli-demo':cliHits,
  'thesis-first':[`lifecycle map before section 1: ${mapStates.map(s=>s.id).join(',')||'none'}`,...earlyEvals.map(id=>`${id}: names Copilot Evals or Vally before section 1`)],
  'stage-named':chapters.map((c,i)=>`chapter at page ${c.start}: stage ${stageList[i]??'none'}`),
  'platform-demo-per-section':perChapter.filter(c=>c.github<15).map(c=>`chapter at page ${c.chapter}: ${c.github.toFixed(1)}s recorded on github.com`).concat(perChapter.length===chapters.length?[]:['a section has no inspected recording']),
  'evals-demo-share':[`Copilot Evals ${evSec.toFixed(1)}s, github.com ${ghSec.toFixed(1)}s (${evSec+ghSec?(evSec/(evSec+ghSec)*100).toFixed(0):0}% Evals, limit 50%)`],
  'evals-lesson-share':[`${evalsLessons.length}/${lessonFirst.length} lesson slides name Copilot Evals or Vally or show an eval-topic component (limit 35%): ${evalsLessons.map(s=>s.id).join(', ')}`]
}
const digest=createHash('sha256').update(read('audit.mjs')).update(read('terms.json')).update(Object.values(lenses).map(l=>JSON.stringify(l)).join()).digest('hex')
const names=Object.keys(v),spec={name:'deck-content-audit',version:'1.0',type:'regression',description:`Mechanical content probes for the comprehension, economy, demo, flow, framework and platform specialists: ${digest}`,
  stimuli:names.map(name=>({name,prompt:name,graders:[{type:'output-matches',config:{pattern:'^observed=true$'}}]}))}
const metrics={tokenUsage:{inputTokens:0,outputTokens:0},toolCallCount:0,toolCallBreakdown:{},simulatedToolCallCount:0,skillActivationCount:0,skillActivationBreakdown:{},turnCount:0,wallTimeMs:0,errorCount:0}
const inputs=names.map(name=>JSON.stringify({type:'trial-result',status:'success',trajectory:{id:randomUUID(),stimulus:{name},events:[],output:`observed=${v[name]}`,workDir:'.',metadata:{executor:'deck-content-audit',model:'none',skillsLoaded:[],sessionID:randomUUID()},metrics}})).join('\n')+'\n'
const save=(n,d)=>writeFileSync(join(out,n),d)
save('eval.yaml',JSON.stringify(spec,null,2));save('inputs.jsonl',inputs)
save('observations.json',JSON.stringify({digest,url,errors,probes:v,failing,recordings:recordingChecks,states:states.map(({nodes,...s})=>({...s,text:nodes.map(x=>`[${x.kind}] ${x.txt}`)}))},null,2))
const result=spawnSync(process.execPath,[process.env.VALLY_ENTRY,'grade','--eval-spec',join(out,'eval.yaml'),'--output','jsonl','--require-pass'],{input:inputs,encoding:'utf8',env:{...process.env,VALLY_TELEMETRY_OPTOUT:'1'}})
if(result.error||![0,1].includes(result.status))throw result.error??Error(result.stderr)
const grades=result.stdout.trim().split('\n').map(l=>JSON.parse(l))
if(grades.length!==names.length||grades.some(g=>g.status!=='success'||g.gradeResult.passed!==v[g.trajectory.stimulus.name]))throw Error('Missing or inconsistent Vally receipts')
save('grades.jsonl',result.stdout)
console.log(`states ${states.length}, lesson ${lesson.length}, chapters ${chapters.length}, page errors ${errors.length}`)
for(const [id,l] of Object.entries(lenses)){const p=l.probes;console.log(`${id}: ${p.filter(k=>v[k]).length}/${p.length} probes`)}
for(const k of names)if(!v[k])console.log(`FAIL ${k}\n  ${(failing[k]??['(see observations.json)']).slice(0,6).join('\n  ')}${(failing[k]?.length??0)>6?`\n  ... ${failing[k].length-6} more`:''}`)
process.exitCode=names.every(k=>v[k])?0:1
