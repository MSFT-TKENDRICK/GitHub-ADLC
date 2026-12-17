<script setup lang="ts">
// Recorded Copilot Evals and GitHub demo with chapter pins.
// Chapters are the resting states: the presenter's clicker plays one chapter and holds on its last frame;
// Play runs straight through. Dragging snaps between pins; the playhead only moves while the video plays.
import {computed,onBeforeUnmount,onMounted,ref,watch} from 'vue'
import {useNav,useSlideContext} from '@slidev/client'
import {CLIPS} from '../data/clips.mjs'
import {ICONS} from '../data/icons.mjs'
import {EXPORTING} from '../data/export.mjs'

const props=defineProps<{id:string}>()
const clip=computed(()=>(CLIPS as any)[props.id])
const chapters=computed<{caption:string;outStart:number;outEnd:number;speed:number}[]>(()=>clip.value.timeline)
const dur=computed<number>(()=>clip.value.durationSec)
const count=computed(()=>chapters.value.length)
const startOf=(i:number)=>chapters.value[i].outStart
const endOf=(i:number)=>i+1<count.value?startOf(i+1):dur.value
// A paused frame should not sit inside the 0.3 s crossfade from the previous chapter.
const cueOf=(i:number)=>i===0?0.02:Math.min(startOf(i)+0.32,endOf(i)-0.1)
const base=import.meta.env.BASE_URL
const src=computed(()=>`${base}ide/${props.id}.mp4`),poster=computed(()=>`${base}ide/${props.id}.png`),prov=computed(()=>`${base}ide/${props.id}.json`)

const {$clicksContext,$clicks,$page}=useSlideContext(),{currentPage}=useNav()
const isActive=computed(()=>currentPage.value===$page.value)
const clamp=(v:number,lo:number,hi:number)=>Math.min(hi,Math.max(lo,v))

const video=ref<HTMLVideoElement>(),rail=ref<HTMLElement>(),carrier=ref<HTMLElement>(),fill=ref<HTMLElement>()
const active=ref(0),playing=ref(false),dragging=ref(false),info=ref(false),at=ref(0)
let mode:'chapter'|'through'='chapter',holdAt=Infinity,raf=0,expected:number|null=null,pending:number|null=null,spaceDown=false,activeSince=0
let grab:{id:number;rect:DOMRect;moved:boolean;x:number}|null=null

const atEnd=computed(()=>!playing.value&&at.value>=dur.value-0.15)
const state=computed(()=>playing.value?'pause':atEnd.value?'replay':'play')
const speed=computed(()=>chapters.value[active.value]?.speed??1)
const speedLabel=computed(()=>speed.value>1?`${speed.value}× speed`:speed.value<1?`Slowed to ${speed.value}×`:'')
const sync=(ICONS as Record<string,{paths:{d:string}[]}>).sync.paths
const clock=(s:number)=>{s=Math.round(s);return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`}

function place(t:number){
  at.value=t
  const p=clamp(t/dur.value,0,1)
  if(carrier.value)carrier.value.style.transform=`translateX(${p*100}%)`
  if(fill.value)fill.value.style.transform=`scaleX(${p})`
}
function chapterAt(t:number){let i=0;for(let k=0;k<count.value;k++)if(startOf(k)<=t+0.001)i=k;return i}
function seek(t:number){
  const v=video.value;if(!v)return
  if(v.readyState<1){pending=t;place(t);return}
  v.currentTime=t;place(t)
}
// Clicks follow playback without re-triggering it: the watcher skips the value we set ourselves.
function setClicks(n:number){n=clamp(n,0,count.value);if(n===(Number($clicks.value)||0))return;expected=n;$clicksContext.current=n}
function loop(){
  const v=video.value;if(!v||grab)return
  const t=v.currentTime
  if(t>=holdAt-0.04){v.pause();v.currentTime=holdAt-0.04;place(holdAt-0.04);return}
  place(t)
  const i=chapterAt(t)
  if(i!==active.value){active.value=i;if(mode==='through')setClicks(i+1)}
  raf=requestAnimationFrame(loop)
}
async function start(){
  const v=video.value;if(!v)return
  try{await v.play()}catch{playing.value=false}
}
// Play one chapter and hold on its last frame: what the clicker does.
function playChapter(i:number){
  i=clamp(i,0,count.value-1);mode='chapter';holdAt=endOf(i);active.value=i
  seek(i===0?0.02:startOf(i));start()
}
function cue(i:number){
  const v=video.value;v?.pause();i=clamp(i,0,count.value-1);active.value=i;holdAt=Infinity;seek(cueOf(i))
}
function toggle(){
  const v=video.value;if(!v)return
  if(playing.value){v.pause();return}
  mode='through';holdAt=Infinity
  if(atEnd.value){active.value=0;setClicks(1);seek(0.02)}
  else if($clicks.value===0)setClicks(1)
  start()
}
function go(i:number){
  i=clamp(i,0,count.value-1)
  if(i+1===(Number($clicks.value)||0))playChapter(i)
  else{expected=null;$clicksContext.current=i+1}
}

// The clicker plays one chapter. Arriving on the slide (forward or back) only cues the frame.
watch(()=>Number($clicks.value)||0,c=>{
  if(expected!==null&&c===expected){expected=null;return}
  expected=null
  if(!isActive.value||c===0||performance.now()-activeSince<150){cue(c===0?0:c-1);return}
  playChapter(c-1)
})
watch(isActive,a=>{if(a)activeSince=performance.now();else{video.value?.pause();info.value=false}},{flush:'sync'})

function onPlay(){playing.value=true;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
function onPause(){playing.value=false;cancelAnimationFrame(raf);if(video.value&&!grab)place(video.value.currentTime)}
function onMeta(){if(pending!=null&&video.value){video.value.currentTime=pending;pending=null}}

// Drag between pins: the thumb snaps to the nearest chapter while the frame under it is shown.
// Pins don't stop pointerdown, so grabbing the thumb (which sits on a pin) starts the drag; a press-release is a pin click.
function down(e:PointerEvent){
  if(e.button!==0||!rail.value)return
  video.value?.pause();(e.currentTarget as Element).setPointerCapture(e.pointerId)
  grab={id:e.pointerId,rect:rail.value.getBoundingClientRect(),moved:false,x:e.clientX};dragging.value=true;snap(e)
}
function snap(e:PointerEvent){
  if(!grab)return
  const t=clamp((e.clientX-grab.rect.left)/grab.rect.width,0,1)*dur.value
  let best=0;for(let k=0;k<count.value;k++)if(Math.abs(startOf(k)-t)<Math.abs(startOf(best)-t))best=k
  if(best!==active.value||!grab.moved){active.value=best;seek(cueOf(best));place(startOf(best))}
}
function move(e:PointerEvent){if(!grab||e.pointerId!==grab.id)return;if(Math.abs(e.clientX-grab.x)>3)grab.moved=true;snap(e)}
function up(e:PointerEvent){if(!grab||e.pointerId!==grab.id)return;grab=null;dragging.value=false;go(active.value)}
function cancel(){if(!grab)return;grab=null;dragging.value=false}

function key(e:KeyboardEvent){
  let handled=true
  if(e.key===' '||e.key==='k'){if(!e.repeat){spaceDown=e.key===' ';toggle()}}
  else if(e.key==='Home')go(0)
  else if(e.key==='End')go(count.value-1)
  // On the focused slider, Left/Right step chapters; past either end the key falls through so the slide changes.
  else if((e.key==='ArrowRight'||e.key==='ArrowLeft')&&(e.target as Element)?.getAttribute?.('role')==='slider'){
    const n=active.value+(e.key==='ArrowRight'?1:-1)
    if(n<0||n>=count.value)return
    go(n)
  }
  else if(e.key==='Escape'&&info.value)info.value=false
  else handled=false
  if(handled){e.preventDefault();e.stopPropagation()}
}
function keyup(e:KeyboardEvent){if(e.key===' '){e.preventDefault();e.stopPropagation();setTimeout(()=>spaceDown=false)}}
function press(){if(!spaceDown)toggle()}
function hide(){if(document.hidden)video.value?.pause()}

onMounted(()=>{const c=Number($clicks.value)||0;if(isActive.value)activeSince=performance.now();cue(c?c-1:0);document.addEventListener('visibilitychange',hide)})
onBeforeUnmount(()=>{cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',hide)})
</script>

<template>
  <!-- Export: every step is listed beside the poster; the exporter overlays the real video on [data-video]. -->
  <template v-if="EXPORTING">
    <p class="rx-meta" data-label><span class="mono">{{clock(dur)}} · {{count}} steps</span><span class="pill outline-green" data-provenance-tag>{{clip.pill}}</span></p>
    <figure class="rx" :class="{dense:count>8,denser:count>12}" data-recording-export :aria-label="`Recording: ${clip.title}`">
      <ol class="steps" data-label>
        <li v-for="(c,i) in chapters" :key="i"><span class="n mono">{{String(i+1).padStart(2,'0')}}</span><span>{{c.caption}}</span></li>
      </ol>
      <div class="still" data-video :data-clip="id"><img :src="poster" :alt="clip.title"/></div>
    </figure>
  </template>
  <figure v-else class="rec" data-recording :data-provenance="prov" :aria-label="`Recording: ${clip.title}`"
    :class="{dragging,playing}" @keydown="key" @keyup="keyup" @pointerdown.stop @touchstart.stop @touchend.stop @click.stop>
    <div class="screen">
      <video ref="video" :src="src" :poster="poster" muted playsinline preload="auto" :data-provenance="prov"
        :aria-label="clip.title" @play="onPlay" @pause="onPause" @ended="onPause" @loadedmetadata="onMeta"/>
    </div>

    <div class="side" data-label>
      <div class="meta">
        <p class="count mono">Step {{active+1}} of {{count}}</p>
        <Transition name="badge"><span v-if="speedLabel" :key="speedLabel" class="speed"><Icon name="clock" :size="15"/>{{speedLabel}}</span></Transition>
      </div>
      <div class="cap-wrap" aria-live="polite">
        <Transition name="cap"><p :key="active" class="cap">{{chapters[active].caption}}</p></Transition>
      </div>
      <div class="prov">
        <span class="pill outline-green" data-provenance-tag>{{clip.pill}}</span>
        <button type="button" class="info" :aria-expanded="info" aria-label="How this recording was made" @click="info=!info"><Icon name="info" :size="18"/></button>
        <Transition name="pop"><div v-if="info" class="pop" role="dialog" aria-label="How this recording was made">
          <p v-for="(d,i) in clip.disclosure" :key="i">{{d}}</p>
          <p v-if="clip.limits" class="lim">{{clip.limits}}</p>
        </div></Transition>
      </div>
    </div>

    <div class="controls" role="group" :aria-label="`${clip.title}: playback`">
      <button class="primary" type="button" :aria-label="state==='pause'?'Pause':state==='replay'?'Replay from the start':'Play'" @click="press">
        <span class="glyph" aria-hidden="true">
          <svg viewBox="0 0 16 16" :class="{on:state==='play'}"><path d="M4.2 2.3a.7.7 0 0 0-1.07.6v10.2a.7.7 0 0 0 1.07.6l8.4-5.1a.7.7 0 0 0 0-1.2Z"/></svg>
          <svg viewBox="0 0 16 16" :class="{on:state==='pause'}"><rect x="3.5" y="2.5" width="3" height="11" rx=".6"/><rect x="9.5" y="2.5" width="3" height="11" rx=".6"/></svg>
          <svg viewBox="0 0 16 16" :class="{on:state==='replay'}"><path v-for="(p,i) in sync" :key="i" :d="p.d"/></svg>
        </span>
        <span class="word">{{state==='pause'?'Pause':state==='replay'?'Replay':'Play'}}</span>
      </button>
      <div ref="rail" class="track" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="cancel" @lostpointercapture="cancel">
        <div class="line" aria-hidden="true"><i ref="fill" class="fill"/></div>
        <button v-for="(c,i) in chapters" :key="i" type="button" class="pin" :data-t="c.outStart"
          :class="{reached:c.outStart<=at+0.001,current:i===active}" :style="{left:`${c.outStart/dur*100}%`}"
          :aria-label="`Step ${i+1}: ${c.caption}`" :aria-current="i===active?'step':undefined"
          @click="e=>{if(!e.detail)go(i)}"/>
        <div ref="carrier" class="carrier"><div class="thumb" role="slider" tabindex="0" :aria-valuemin="1" :aria-valuemax="count"
          :aria-valuenow="active+1" :aria-valuetext="`Step ${active+1} of ${count}: ${chapters[active].caption}`" aria-label="Recording step"/></div>
      </div>
    </div>
  </figure>
</template>

<style scoped>
.rx-meta{position:absolute;right:72px;top:52px;display:flex;align-items:center;gap:12px;color:var(--steel);font-size:17px}
.rx{position:absolute;left:72px;right:72px;top:168px;bottom:64px;margin:0;display:grid;grid-template-columns:1fr 752px;column-gap:32px;align-items:start}
.steps{list-style:none;margin:0;padding:0;display:grid;gap:12px}
.steps li{display:grid;grid-template-columns:30px 1fr;column-gap:8px;align-items:baseline;font:520 18px/1.3 var(--font-sans);color:var(--paper);text-wrap:pretty}
.steps .n{font-size:15px;color:var(--green-signal)}
.dense .steps{gap:7px}
.dense .steps li{font-size:15.5px;line-height:1.25}
.dense .steps .n{font-size:13px}
.denser .steps{gap:5px}
.denser .steps li{font-size:14px;line-height:1.22}
.denser .steps .n{font-size:12px}
.still{width:752px;height:454px;background:#000;outline:1px solid var(--border);overflow:hidden}
.still img{display:block;width:100%;height:100%;object-fit:contain}
.rec{position:absolute;left:72px;top:64px;width:1136px;height:582px;margin:0;pointer-events:none}
.rec>*{pointer-events:auto}
.screen{position:absolute;left:288px;top:0;width:848px;height:512px;background:#000;outline:1px solid var(--border);overflow:hidden}
video{display:block;width:100%;height:100%;object-fit:contain}
.side{position:absolute;left:0;top:204px;width:264px;bottom:76px;display:flex;flex-direction:column;gap:14px}
.meta{display:flex;align-items:center;gap:10px;min-height:28px}
.count{color:var(--steel);font-size:17px;white-space:nowrap}
.speed{display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 10px;border-radius:999px;white-space:nowrap;
  border:1px solid var(--orange);color:var(--orange);font:600 15px/1 var(--font-sans)}
.cap-wrap{position:relative;min-height:170px}
.cap{position:absolute;inset:0 0 auto;font:560 27px/1.24 var(--font-sans);color:var(--paper);text-wrap:pretty}
.prov{position:relative;margin-top:auto;display:flex;align-items:center;gap:8px}
.info{width:30px;height:30px;display:grid;place-items:center;border:1px solid var(--border);border-radius:50%;background:transparent;color:var(--steel);cursor:pointer;
  transition:transform 120ms var(--ease-out),color 160ms ease,border-color 160ms ease}
.info:active{transform:scale(.94)}
.pop{position:absolute;left:0;bottom:42px;width:380px;z-index:5;padding:14px 16px;background:var(--black);border:1px solid var(--border);border-radius:6px;
  display:grid;gap:8px;font-size:16px;line-height:1.4;color:var(--paper);transform-origin:bottom left}
.pop .lim{color:var(--steel)}
.controls{position:absolute;left:0;right:0;top:526px;display:grid;grid-template-columns:264px 1fr;column-gap:24px;align-items:center}
.primary{justify-self:start;height:48px;min-width:142px;padding:0 20px 0 16px;display:inline-flex;align-items:center;gap:10px;border:0;border-radius:6px;
  background:var(--green);color:var(--black);font:600 22px/1 var(--font-sans);cursor:pointer;transition:transform 100ms var(--ease-out),background-color 160ms ease}
.primary:active{transform:scale(.97)}
.glyph{position:relative;width:20px;height:20px}
.glyph svg{position:absolute;inset:0;width:20px;height:20px;fill:currentColor;opacity:0;transform:scale(.8);filter:blur(4px);
  transition:opacity 160ms var(--ease-out),transform 160ms var(--ease-out),filter 160ms var(--ease-out)}
.glyph svg.on{opacity:1;transform:scale(1);filter:blur(0)}
.track{position:relative;height:44px;margin:0 12px;cursor:pointer;touch-action:none}
.line{position:absolute;inset:20px 0 auto;height:3px;background:var(--border)}
.fill{position:absolute;inset:0;background:var(--green-signal);transform-origin:left;transform:scaleX(0)}
.pin{position:absolute;top:21.5px;width:14px;height:14px;padding:0;border-radius:50%;background:var(--black);border:2px solid var(--gray);transform:translate(-50%,-50%);cursor:pointer;
  transition:background-color 160ms ease,border-color 160ms ease,transform 140ms var(--ease-out)}
.pin::after{content:"";position:absolute;inset:-10px}
.pin.reached{background:var(--green-signal);border-color:var(--green-signal)}
.pin.current{transform:translate(-50%,-50%) scale(1.25)}
.carrier{position:absolute;inset:21.5px 0 auto;height:0;pointer-events:none;transform:translateX(0)}
.thumb{position:absolute;left:0;top:0;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:var(--paper);border:5px solid var(--black);
  box-shadow:0 0 0 2px var(--paper);pointer-events:none}
.dragging .carrier{transition:transform 140ms var(--ease-out)}
.rec:not(.playing):not(.dragging) .carrier,.rec:not(.playing):not(.dragging) .fill{transition:transform 240ms var(--ease-out)}
.primary:focus-visible,.pin:focus-visible,.thumb:focus-visible,.info:focus-visible{outline:2px solid var(--blue-pale);outline-offset:3px}
.cap-enter-active{transition:opacity 200ms var(--ease-out),transform 200ms var(--ease-out),filter 200ms var(--ease-out)}
.cap-leave-active{transition:opacity 120ms ease;position:absolute}
.cap-enter-from{opacity:0;transform:translateY(6px);filter:blur(2px)}
.cap-leave-to{opacity:0}
.badge-enter-active{transition:opacity 160ms var(--ease-out),transform 160ms var(--ease-out)}.badge-leave-active{transition:opacity 100ms ease}
.badge-enter-from{opacity:0;transform:scale(.95)}.badge-leave-to{opacity:0}
.pop-enter-active{transition:opacity 160ms var(--ease-out),transform 160ms var(--ease-out)}.pop-leave-active{transition:opacity 100ms ease}
.pop-enter-from{opacity:0;transform:scale(.97)}.pop-leave-to{opacity:0}
@media(hover:hover) and (pointer:fine){
  .primary:hover{background:var(--green-signal)}
  .pin:hover{border-color:var(--paper)}
  .info:hover{color:var(--paper);border-color:var(--steel)}
}
@media(prefers-reduced-motion:reduce){
  .carrier,.fill,.pin,.primary,.glyph svg,.info{transition:none!important}
  .glyph svg{transform:none;filter:none}
  .cap-enter-active,.badge-enter-active,.pop-enter-active{transition:opacity 120ms linear}
  .cap-enter-from,.badge-enter-from,.pop-enter-from{transform:none;filter:none}
  .primary:active,.info:active,.pin.current{transform:translate(-50%,-50%)}
  .primary:active,.info:active{transform:none}
}
</style>
