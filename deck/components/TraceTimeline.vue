<script setup lang="ts">
// Discrete stepper for a recorded sequence. Stops are the only resting states: no elapsed-time interpolation.
// Slide clicks are the source of truth, so a presenter's arrow keys or clicker step through the same states.
import {computed,onBeforeUnmount,onMounted,ref,watch} from 'vue'
import {useNav,useSlideContext} from '@slidev/client'
import {ICONS} from '../data/icons.mjs'
import {EXPORTING} from '../data/export.mjs'

const props=withDefaults(defineProps<{labels:readonly string[];name:string;dwell?:number}>(),{dwell:2400})
const emit=defineEmits<{change:[step:number]}>()
const {$clicksContext,$clicks,$page}=useSlideContext(),{currentPage}=useNav()
const last=computed(()=>props.labels.length-1)
const clamp=(n:number,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n))
const step=computed(()=>clamp(Math.round(Number($clicks.value)||0),0,last.value))
const playing=ref(false),dragging=ref(false),autoplay=ref(false)
const rail=ref<HTMLElement>(),carrier=ref<HTMLElement>(),fill=ref<HTMLElement>()
const mode=computed(()=>playing.value?'pause':step.value===last.value?'replay':'play')
const sync=(ICONS as Record<string,{paths:{d:string}[]}>).sync.paths
let timer:ReturnType<typeof setTimeout>|undefined,grab:{id:number;x:number;rect:DOMRect;moved:boolean;trail:[number,number][]}|null=null,spaceDown=false

function set(n:number){$clicksContext.current=clamp(n,0,last.value)}
function stop(){clearTimeout(timer);playing.value=false;autoplay.value=false}
function go(n:number){stop();set(n);place(step.value/last.value)}
function advance(){
  timer=setTimeout(()=>{
    // Decide from the target, not from $clicks, which updates a tick later.
    const n=Math.min(step.value+1,last.value)
    autoplay.value=true;set(n)
    if(n>=last.value)playing.value=false
    else advance()
  },props.dwell)
}
function toggle(){
  if(playing.value){stop();return}
  if(step.value===last.value){autoplay.value=false;set(0)}
  playing.value=true;advance()
}
function place(p:number){
  if(!carrier.value||!fill.value)return
  carrier.value.style.transform=`translateX(${p*100}%)`
  fill.value.style.transform=`scaleX(${clamp(p)})`
}
function down(e:PointerEvent){
  if(e.button!==0||!rail.value)return
  stop();(e.currentTarget as Element).setPointerCapture(e.pointerId)
  grab={id:e.pointerId,x:e.clientX,rect:rail.value.getBoundingClientRect(),moved:false,trail:[[e.timeStamp,e.clientX]]}
}
function move(e:PointerEvent){
  if(!grab||e.pointerId!==grab.id)return
  if(!grab.moved&&Math.abs(e.clientX-grab.x)<4)return
  grab.moved=true;dragging.value=true
  // Stops are the only states: the thumb jumps between them while the pointer moves.
  const p=clamp((e.clientX-grab.rect.left)/grab.rect.width)
  grab.trail.push([e.timeStamp,e.clientX]);if(grab.trail.length>5)grab.trail.shift()
  const n=Math.round(p*last.value);if(n!==step.value)set(n);place(n/last.value)
}
function up(e:PointerEvent){
  if(!grab||e.pointerId!==grab.id)return
  const p=clamp((e.clientX-grab.rect.left)/grab.rect.width)*last.value
  let n=Math.round(p)
  if(grab.moved){
    // Velocity from the last 100ms only: a drag that stopped before release is not a flick.
    const t1=e.timeStamp,recent=grab.trail.filter(([t])=>t>=t1-100)
    const v=recent.length?(e.clientX-recent[0][1])/Math.max(1,t1-recent[0][0]):0
    // A flick carries to the next stop in its direction, regardless of distance.
    if(Math.abs(v)>0.3)n=v>0?Math.ceil(p-0.001):Math.floor(p+0.001)
  }
  grab=null;dragging.value=false;set(n);place(step.value/last.value)
}
function cancel(){if(!grab)return;grab=null;dragging.value=false;place(step.value/last.value)}

function key(e:KeyboardEvent){
  const delta:Record<string,number>={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}
  let handled=true
  if(e.key===' '||e.key==='k'){if(!e.repeat){spaceDown=e.key===' ';toggle()}}
  else if(e.key in delta)go(step.value+delta[e.key])
  else if(e.key==='Home')go(0)
  else if(e.key==='End')go(last.value)
  else handled=false
  if(handled){e.preventDefault();e.stopPropagation()}
}
function keyup(e:KeyboardEvent){if(e.key===' '){e.preventDefault();e.stopPropagation();setTimeout(()=>spaceDown=false)}}
function press(){if(!spaceDown)toggle()}
function hide(){if(document.hidden)stop()}

watch(step,s=>{emit('change',s);if(!dragging.value)place(s/last.value)},{flush:'post'})
watch(currentPage,p=>{if(p!==$page.value)stop()})
onMounted(()=>{place(step.value/last.value);emit('change',step.value);document.addEventListener('visibilitychange',hide)})
onBeforeUnmount(()=>{stop();document.removeEventListener('visibilitychange',hide)})
</script>
<template>
  <div class="player" role="group" :aria-label="name" :class="{dragging,autoplay}"
    @keydown="key" @keyup="keyup" @pointerdown.stop @touchstart.stop @touchend.stop @click.stop>
    <button class="primary" type="button" :style="EXPORTING?{visibility:'hidden'}:undefined" :aria-label="mode==='pause'?'Pause':mode==='replay'?'Replay from the start':'Play'" @click="press">
      <span class="glyph" aria-hidden="true">
        <svg viewBox="0 0 16 16" :class="{on:mode==='play'}"><path d="M4.2 2.3a.7.7 0 0 0-1.07.6v10.2a.7.7 0 0 0 1.07.6l8.4-5.1a.7.7 0 0 0 0-1.2Z"/></svg>
        <svg viewBox="0 0 16 16" :class="{on:mode==='pause'}"><rect x="3.5" y="2.5" width="3" height="11" rx=".6"/><rect x="9.5" y="2.5" width="3" height="11" rx=".6"/></svg>
        <svg viewBox="0 0 16 16" :class="{on:mode==='replay'}"><path v-for="(p,i) in sync" :key="i" :d="p.d"/></svg>
      </span>
      <span class="word">{{mode==='pause'?'Pause':mode==='replay'?'Replay':'Play'}}</span>
    </button>
    <div class="stepper">
      <div ref="rail" class="track" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="cancel" @lostpointercapture="cancel">
        <div class="rail" aria-hidden="true"><i ref="fill" class="fill"/></div>
        <i v-for="(l,i) in labels" :key="l" class="stop" :class="{reached:i<=step}" :style="{left:`${i/last*100}%`}" aria-hidden="true"/>
        <div ref="carrier" class="carrier">
          <div class="thumb" role="slider" tabindex="0" aria-valuemin="0" :aria-valuemax="last" :aria-valuenow="step"
            :aria-valuetext="`${step+1} of ${labels.length}: ${labels[step]}`" :aria-label="`${name} step`"/>
        </div>
      </div>
      <div class="names">
        <button v-for="(l,i) in labels" :key="l" type="button" class="name" :style="{left:`${i/last*100}%`}"
          :aria-current="step===i?'step':undefined" @click="go(i)">{{l}}</button>
      </div>
    </div>
  </div>
</template>
<style scoped>
.player{display:grid;grid-template-columns:auto 1fr;align-items:start;gap:36px;padding-top:12px;border-top:1px solid var(--border)}
.player .primary{position:relative;height:48px;min-width:142px;padding:0 20px 0 16px;display:inline-flex;align-items:center;gap:10px;border:0;border-radius:6px;
  background:var(--green);color:var(--black);font:600 22px/1 var(--font-sans);cursor:pointer;
  transition:transform 100ms var(--ease-out),background-color 160ms ease}
.player .primary:active{transform:scale(.97)}
.glyph{position:relative;width:20px;height:20px}
.glyph svg{position:absolute;inset:0;width:20px;height:20px;fill:currentColor;opacity:0;transform:scale(.8);filter:blur(4px);
  transition:opacity 160ms var(--ease-out),transform 160ms var(--ease-out),filter 160ms var(--ease-out)}
.glyph svg.on{opacity:1;transform:scale(1);filter:blur(0)}
.stepper{position:relative;min-width:0;padding-inline:12px}
.track{position:relative;height:44px;cursor:pointer;touch-action:none}
.rail{position:absolute;inset:20px 0 auto;height:3px;background:var(--border)}
.fill{position:absolute;inset:0;background:var(--green-signal);transform-origin:left}
.stop{position:absolute;top:21.5px;width:12px;height:12px;border-radius:50%;background:var(--black);border:2px solid var(--gray);transform:translate(-50%,-50%);
  transition:background-color 160ms ease,border-color 160ms ease}
.stop.reached{background:var(--green-signal);border-color:var(--green-signal)}
.carrier{position:absolute;inset:21.5px 0 auto;height:0;pointer-events:none}
.thumb{position:absolute;left:0;top:0;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;background:var(--paper);border:5px solid var(--black);
  box-shadow:0 0 0 2px var(--paper);pointer-events:auto;cursor:grab;transition:transform 140ms var(--ease-out)}
.carrier,.fill{transition:transform 240ms var(--ease-out)}
.autoplay .carrier,.autoplay .fill{transition-duration:300ms;transition-timing-function:var(--ease-in-out,cubic-bezier(.77,0,.175,1))}
.dragging .carrier,.dragging .fill{transition-duration:140ms}
.dragging .thumb{cursor:grabbing;transform:scale(1.12)}
.names{position:relative;height:30px}
.player .name{position:absolute;top:0;padding:2px 4px;transform:translateX(-50%);border:0;border-radius:6px;background:none;color:var(--steel);
  font:520 21px/1.2 var(--font-sans);white-space:nowrap;cursor:pointer;transition:color 160ms ease}
.player .name:first-child{transform:translateX(-12px)}.player .name:last-child{transform:translateX(calc(-100% + 12px))}
.player .name[aria-current=step]{color:var(--paper);font-weight:650}
.player .primary:focus-visible,.player .name:focus-visible,.player .thumb:focus-visible{outline:2px solid var(--blue-pale);outline-offset:2px}
@media(hover:hover) and (pointer:fine){
  .player .primary:hover{background:var(--green-signal)}
  .player .name:hover{color:var(--paper)}
  .track:hover .thumb{transform:scale(1.08)}
}
@media(prefers-reduced-motion:reduce){
  .carrier,.fill,.thumb,.primary,.glyph svg{transition:opacity 120ms linear}
  .player .primary:active,.dragging .thumb,.track:hover .thumb{transform:none}
  .glyph svg{transform:none;filter:none}
}
</style>
