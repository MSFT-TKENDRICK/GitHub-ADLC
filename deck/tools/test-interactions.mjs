// Interaction tests for the deck's controls, run against the built deck. Usage: node tools/test-interactions.mjs [url]
// Covers: recording chapters via the clicker, Space play/pause, pin clicks, drag snapping, back-navigation cueing,
// Left/Right on the focused recording slider, the discrete stepper (keys, Space autoplay, drag, labels), the two-state toggles,
// the check reveal, and knowledge-check figures that must not show the answer before the reveal.
import {chromium} from 'playwright-chromium'
import {readFileSync} from 'node:fs'
const url=process.argv[2]??'http://127.0.0.1:43192/'
const browser=await chromium.launch()
const page=await browser.newPage({viewport:{width:1280,height:720}})
const errors=[];page.on('pageerror',e=>errors.push(e.message))
let failed=0
const ok=(name,cond,detail='')=>{console.log(`${cond?'PASS':'FAIL'}  ${name}${detail?`  (${detail})`:''}`);if(!cond)failed++}
const wait=ms=>page.waitForTimeout(ms)
async function open(n){await page.goto(new URL(`#/${n}`,url).href);await page.waitForSelector(`#slideshow .slidev-page-${n}`);await wait(900)}
const slide=n=>`#slideshow .slidev-page-${n}`
const pageNo=()=>page.evaluate(()=>Number(location.hash.match(/#\/(\d+)/)?.[1]))

// ---------- Recording (slide 16: build, recorded on github.com) ----------
const REC=16
await open(REC)
const R=slide(REC)
const clip=await page.evaluate(async()=>(await (await fetch('ide/build.json')).json()))
const T=clip.timeline,dur=clip.durationSec,endOf=i=>i+1<T.length?T[i+1].outStart:dur
// Serving: without byte ranges Chromium cannot seek, so every step jump silently restarts the clip from 0.
const recIds=[...new Set([...readFileSync(new URL('../slides.md',import.meta.url),'utf8').matchAll(/<Recording id="([a-z-]+)"/g)].map(m=>m[1]))]
for(const id of recIds){
  const r=await page.evaluate(async id=>{const x=await fetch(`ide/${id}.mp4`,{headers:{Range:'bytes=0-1'}});return {st:x.status,type:x.headers.get('content-type')}},id)
  ok(`serving: ${id}.mp4 answers a byte range as video/mp4`,r.st===206&&r.type==='video/mp4',`status=${r.st} type=${r.type}`)
}
const seekEnd=await page.evaluate(s=>{const v=document.querySelector(s+' [data-recording] video');return v.seekable.length?v.seekable.end(0):0},R)
ok(`serving: the slide ${REC} recording is seekable to its end`,seekEnd>=dur-0.5,`seekable to ${seekEnd.toFixed(1)}s of ${dur}s`)
const rec=()=>page.evaluate(s=>{const r=document.querySelector(s+' [data-recording]'),v=r.querySelector('video'),th=r.querySelector('.thumb')
  return {t:v.currentTime,paused:v.paused,cap:r.querySelector('.cap')?.textContent,now:+th.getAttribute('aria-valuenow'),carrier:r.querySelector('.carrier').style.transform,word:r.querySelector('.primary .word').textContent}},R)
let s=await rec()
ok('recording: arrives paused on step 1',s.paused&&s.now===1&&s.cap===T[0].caption,`${s.cap}`)
await page.keyboard.press('ArrowRight');await wait(250);await page.keyboard.press('ArrowRight');await wait(500)
s=await rec()
ok('recording: clicker plays the chapter it lands on',!s.paused&&s.now===2&&s.t>=T[1].outStart-0.05,`t=${s.t.toFixed(2)}`)
// Headless playback can run a little slower than real time, so wait for the chapter to stop (bounded), then check where it stopped.
const holdBy=Date.now()+((endOf(1)-T[1].outStart)*1.5+3)*1000
do{await wait(250);s=await rec()}while(!s.paused&&Date.now()<holdBy)
ok('recording: holds on the last frame of that chapter',s.paused&&Math.abs(s.t-(endOf(1)-0.04))<0.25&&s.cap===T[1].caption,`t=${s.t.toFixed(2)} end=${endOf(1)}`)
// Space on the focused play button toggles exactly once and never advances the slide.
await page.focus(`${R} .primary`);await page.keyboard.press('Space');await wait(500)
s=await rec();const afterPlay=s
ok('recording: Space plays straight through',!s.paused&&s.word==='Pause',`word=${s.word}`)
await page.keyboard.press('Space');await wait(300)
s=await rec()
ok('recording: Space pauses',s.paused&&s.word!=='Pause',`word=${s.word}`)
ok('recording: Space did not change slides',await pageNo()===REC)
// Pin click jumps to that chapter and plays it.
await page.click(`${R} .pin >> nth=4`);await wait(500)
s=await rec()
ok('recording: pin click plays that step',s.now===5&&!s.paused&&s.t>=T[4].outStart-0.05,`now=${s.now} t=${s.t.toFixed(2)}`)
// Grab the thumb (resting on step 5) and drag back to step 2: the thumb rests only on pins.
const box=await page.locator(`${R} .track`).boundingBox()
const xAt=t=>box.x+box.width*t/dur
await page.mouse.move(xAt(T[4].outStart),box.y+22);await page.mouse.down()
const seen=new Set()
for(let k=0;k<=24;k++){await page.mouse.move(xAt(T[4].outStart+(T[1].outStart-T[4].outStart)*k/24),box.y+22);seen.add((await rec()).carrier)}
const pct=c=>+c.match(/translateX\(([-\d.]+)%\)/)[1],onPin=c=>T.some(x=>Math.abs(x.outStart/dur*100-pct(c))<0.01)
ok('recording: grabbing the thumb drags, snapping between pins only',seen.size>1&&[...seen].every(onPin),[...seen].filter(c=>!onPin(c)).join(' ')||`${seen.size} positions, all on pins`)
await page.mouse.up();await wait(500)
s=await rec()
ok('recording: release on a pin plays that step',s.now===2&&!s.paused,`now=${s.now}`)
// Keyboard: Enter on a focused pin plays that step once.
await page.focus(`${R} .pin >> nth=5`);await page.keyboard.press('Enter');await wait(500)
s=await rec()
ok('recording: Enter on a focused pin plays that step',s.now===6&&!s.paused&&s.t<T[5].outStart+1,`now=${s.now} t=${s.t.toFixed(2)}`)
// Leave forward, come back: arriving cues the frame, it does not play.
await page.evaluate(s=>document.querySelector(s+' video').pause(),R)
await open(REC+1);await page.keyboard.press('ArrowLeft');await wait(900)
ok(`recording: back navigation lands on slide ${REC}`,await pageNo()===REC)
s=await rec()
ok('recording: arriving backwards cues the last step without playing',s.paused&&s.now===T.length,`now=${s.now} paused=${s.paused}`)
// Left/Right on the focused slider step chapters; past the last chapter the key goes to the slide.
await page.focus(`${R} .thumb`);await page.keyboard.press('ArrowLeft');await wait(400)
s=await rec()
ok('recording: Left on the focused slider plays the previous step',s.now===T.length-1&&!s.paused&&await pageNo()===REC,`now=${s.now} page=${await pageNo()}`)
await page.keyboard.press('ArrowRight');await wait(400)
s=await rec()
ok('recording: Right on the focused slider plays the next step',s.now===T.length&&await pageNo()===REC,`now=${s.now}`)
await page.keyboard.press('ArrowRight');await wait(900)
ok('recording: Right on the last step hands off to the next slide',await pageNo()===REC+1,`page=${await pageNo()}`)

// ---------- Knowledge checks don't show the answer before the reveal ----------
await open(17)
const k17=()=>page.evaluate(s=>({answer:document.querySelectorAll(s+' .answer').length,right:document.querySelectorAll(s+' .choice.right').length}),slide(17))
let k=await k17()
ok('check slide 17: no answer or marked choice before the reveal',k.answer===0&&k.right===0,JSON.stringify(k))
await page.click(`${slide(17)} .reveal`);await wait(700)
k=await k17()
ok('check slide 17: reveal shows the answer and marks one choice',k.answer===1&&k.right===1,JSON.stringify(k))
await open(29)
const box28=()=>page.locator(`${slide(29)} .box`).textContent()
let b28=await box28()
ok('check slide 29: no pending or blocked state before the reveal',!/Expected|haven.t completed|blocked/i.test(b28),b28.replace(/\s+/g,' ').slice(0,90))
await page.click(`${slide(29)} .reveal`);await wait(500)
b28=await box28()
ok('check slide 29: reveal shows the pending check and the blocked merge',/Expected/.test(b28)&&/Merging is blocked/.test(b28))
const md=readFileSync(new URL('../slides.md',import.meta.url),'utf8')
const keys=[...md.matchAll(/:correct="\[(\d)\]"/g)].map(m=>+m[1])
ok('checks: the correct answer is not always in the same position',new Set(keys).size>=3,`positions ${keys.map(i=>'ABCD'[i]).join(' ')}`)

// ---------- Discrete stepper (slide 20: five stops) ----------
const STP=20
await open(STP)
const P=slide(STP)
const st=()=>page.evaluate(s=>{const th=document.querySelector(s+' .thumb');return {now:+th.getAttribute('aria-valuenow'),carrier:document.querySelector(s+' .carrier').style.transform,word:document.querySelector(s+' .primary .word').textContent}},P)
await page.keyboard.press('ArrowRight');await wait(200);await page.keyboard.press('ArrowRight');await wait(300)
ok('stepper: clicker advances stops',(await st()).now===2)
await page.focus(`${P} .thumb`);await page.keyboard.press('ArrowRight');await wait(200)
ok('stepper: Right arrow moves one stop',(await st()).now===3)
await page.keyboard.press('ArrowLeft');await wait(200)
ok('stepper: Left arrow moves back one stop',(await st()).now===2)
await page.keyboard.press('End');await wait(200);const e1=(await st()).now
await page.keyboard.press('Home');await wait(200);const h1=(await st()).now
ok('stepper: Home and End jump to the ends',e1===4&&h1===0,`end=${e1} home=${h1}`)
ok('stepper: keys stayed on the slide',await pageNo()===STP)
await page.keyboard.press('Space');await wait(2900)
const ap=await st()
ok('stepper: Space starts autoplay',ap.now===1&&ap.word==='Pause',`now=${ap.now} word=${ap.word}`)
await page.keyboard.press('Space');await wait(2900)
ok('stepper: Space stops autoplay',(await st()).now===1)
const tb=await page.locator(`${P} .track`).boundingBox(),sx=i=>tb.x+tb.width*i/4
await page.mouse.move(sx(0),tb.y+22);await page.mouse.down()
const tseen=new Set();for(let k=0;k<=20;k++){await page.mouse.move(sx(0)+(sx(3)-sx(0))*k/20,tb.y+22);tseen.add((await st()).carrier)}
await page.mouse.move(sx(3),tb.y+22);await wait(150);await page.mouse.up();await wait(300)
const stops=new Set([0,1,2,3,4].map(i=>`translateX(${i/4*100}%)`))
ok('stepper: drag shows stops only',[...tseen].every(c=>stops.has(c)),`${[...tseen].join(' ')}`)
ok('stepper: release rests on the nearest stop',(await st()).now===3)
await page.click(`${P} .name >> nth=1`);await wait(300)
ok('stepper: a label jumps to its stop',(await st()).now===1)

// ---------- Two-state toggles (slides 15 and 27) ----------
for(const n of [15,27]){
  await open(n)
  const tg=()=>page.$$eval(`${slide(n)} .toggle [role=radio]`,b=>b.map(x=>x.getAttribute('aria-checked')))
  ok(`toggle ${n}: starts on the first state`,(await tg()).join()==='true,false')
  await page.keyboard.press('ArrowRight');await wait(300)
  ok(`toggle ${n}: clicker selects the second state`,(await tg()).join()==='false,true')
  await page.click(`${slide(n)} .toggle [role=radio] >> nth=0`);await wait(300)
  ok(`toggle ${n}: tapping the first state goes back`,(await tg()).join()==='true,false'&&await pageNo()===n)
}

// ---------- Check (slide 12) ----------
await open(12)
const C=slide(12)
await page.click(`${C} .choice >> nth=0`);await wait(200)
ok('check: a tapped choice is marked as picked',await page.getAttribute(`${C} .choice >> nth=0`,'aria-pressed')==='true')
ok('check: no answer before the reveal',await page.locator(`${C} .answer`).count()===0)
await page.click(`${C} .reveal`);await wait(500)
const ans=await page.locator(`${C} .answer`).textContent()
ok('check: reveal shows the answer',/Two submissions, one run\./.test(ans??''),ans?.slice(0,40))
ok('check: correct choice is marked',await page.locator(`${C} .choice.right`).count()===1)

const real=errors.filter(m=>!/Wake Lock permission/.test(m))
ok('no page errors (headless Wake Lock denial excluded)',real.length===0,real.join(' | '))
if(errors.length>real.length)console.log(`note  ${errors.length-real.length} Wake Lock denial(s): headless Chromium refuses screen wake lock`)
await browser.close()
console.log(failed?`${failed} failed`:'all passed')
process.exit(failed?1:0)
