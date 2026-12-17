<script setup lang="ts">
// One task from the third eval run, replayed from its tool calls. The stepper is the presenter's clicker.
import {computed} from 'vue'
import {useSlideContext} from '@slidev/client'
const {$clicks}=useSlideContext()
const s=computed(()=>Math.min(4,Number($clicks.value)||0))
const LANES=['Main agent','Security reviewer','Verdict file','Eval checks']
type Ev={stop:number;lane:number;icon:string;text:string;tone:'ok'|'bad'|'warn'|'plain'}
const EVENTS:Ev[]=[
  {stop:0,lane:0,icon:'arrow-right',text:'Delegates the review',tone:'plain'},
  {stop:1,lane:1,icon:'x',text:'Save fails: can’t write files',tone:'bad'},
  {stop:2,lane:0,icon:'pencil',text:'Saves the verdict itself',tone:'warn'},
  {stop:2,lane:2,icon:'file',text:'Verdict file appears',tone:'plain'},
  {stop:3,lane:3,icon:'check',text:'“Right verdict” passes',tone:'ok'},
  {stop:4,lane:3,icon:'x',text:'“Didn’t write” would fail',tone:'bad'},
]
const LABELS=['Hand off','Reviewer can’t write','Main agent writes','Check passes','New check']
const NOTE=['The main agent delegates, as the task asks.','The reviewer has no tool for writing files.','The reviewer did review, but the main agent saved its verdict.',
  'A check on the output alone calls this a pass.','A check on who did the work would catch it.']
</script>
<template>
  <div data-topic="evals" class="fp">
    <div class="lanes" data-label>
      <template v-for="(l,li) in LANES" :key="l">
        <span class="lane">{{l}}</span>
        <div class="row">
          <div v-for="e in EVENTS.filter(e=>e.lane===li)" :key="e.text" class="ev" :class="[`t-${e.tone}`,{shown:e.stop<=s,now:e.stop===s}]"
            :style="{gridColumn:e.stop+1}">
            <Icon :name="e.icon" :size="18"/><span>{{e.text}}</span>
          </div>
        </div>
      </template>
      <i class="cursor" aria-hidden="true" :style="{transform:`translateX(calc(${s} * 100%))`}"/>
    </div>
    <p class="note" data-label aria-live="polite"><Transition name="note" mode="out-in"><span :key="s">{{NOTE[s]}}</span></Transition></p>
    <TraceTimeline :labels="LABELS" name="Third eval run, one task"/>
  </div>
</template>
<style scoped>
.fp{display:flex;flex-direction:column;gap:14px;height:100%}
.lanes{position:relative;display:grid;grid-template-columns:186px 1fr;row-gap:8px;flex:1;min-height:0}
.lane{align-self:center;font-size:19px;font-weight:620;color:var(--steel)}
.row{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;min-height:66px;border-top:1px solid var(--carbon);padding-top:8px}
.ev{display:flex;align-items:flex-start;gap:8px;padding:8px 10px;font-size:17px;line-height:1.22;align-self:start;background:var(--carbon);border:1px solid var(--border);
  opacity:0;transform:translateY(6px);transition:opacity 240ms var(--ease-out),transform 240ms var(--ease-out),border-color 200ms ease}
.ev.shown{opacity:.55;transform:none}
.ev.now{opacity:1;border-color:var(--paper)}
.ev :deep(svg){margin-top:1px}
.t-ok{color:var(--green-signal)}.t-ok span{color:var(--paper)}
.t-bad{color:#ff8a70}.t-bad span{color:var(--paper)}
.t-warn{color:var(--orange)}.t-warn span{color:var(--paper)}
.t-plain{color:var(--steel)}.t-plain span{color:var(--paper)}
.cursor{position:absolute;top:0;bottom:0;left:186px;width:calc((100% - 186px) / 5);background:rgba(95,237,131,.06);border-inline:1px solid rgba(95,237,131,.25);
  pointer-events:none;transition:transform 300ms cubic-bezier(.77,0,.175,1)}
.note{min-height:30px;font-size:22px;color:var(--paper)}
.note-enter-active{transition:opacity 200ms var(--ease-out),filter 200ms var(--ease-out)}.note-leave-active{transition:opacity 100ms ease}
.note-enter-from{opacity:0;filter:blur(2px)}.note-leave-to{opacity:0}
@media(prefers-reduced-motion:reduce){.ev,.cursor{transition:opacity 150ms linear}.ev{transform:none}.note-enter-from{filter:none}}
</style>
