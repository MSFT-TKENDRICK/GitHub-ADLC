<script setup lang="ts">
// What an agent's pull request must pass on main today (Dec 11, after the tests ruleset change), drawn as a floor: deterministic checks first, then calibrated review, then a person.
import {computed} from 'vue'
const props=withDefaults(defineProps<{step?:number;testsRequired?:boolean}>(),{step:0,testsRequired:true})
const s=computed(()=>Math.max(0,Math.min(2,Number(props.step)||0)))
type Tag='agent'|'req'|'notreq'|'adv'|'human'
type Layer={k:number;icon:string;name:string;sub:string;tag:Tag;word:string;mono?:boolean;group:'base'|'floor'|'review'}
const LAYERS=computed<Layer[]>(()=>[
  {k:1,icon:'lock',name:'Approve and run workflows',sub:"A maintainer releases the agent's held runs",tag:'agent',word:'Agent-only',group:'base'},
  {k:2,icon:'checklist',name:'tests',sub:'Every test in the repo, on Linux',tag:props.testsRequired?'req':'notreq',word:props.testsRequired?'Required':'Not required yet',mono:true,group:'floor'},
  {k:3,icon:'beaker',name:'evals',sub:'Tests the reviewer agents',tag:'req',word:'Required',mono:true,group:'floor'},
  {k:4,icon:'copilot',name:'Reviewer agents',sub:'Security, performance, accessibility: 2 of 3 to block',tag:'adv',word:'Advisory',group:'review'},
  {k:5,icon:'person',name:'A person merges',sub:'Draft until a human marks it ready',tag:'human',word:'Human',group:'review'},
])
const hot=(g:string)=>(s.value===1&&g==='floor')||(s.value===2&&g==='review')
const dim=(g:string)=>s.value>0&&!hot(g)
// Rows are 60px with 8px gaps, drawn bottom-up, so layer k sits (5-k)*68px from the top.
const ROW=60,GAP=8,top=(k:number)=>(5-k)*(ROW+GAP)
</script>
<template>
  <div class="af" data-label :class="`s${s}`">
    <p class="pr"><Icon name="git-pull-request" :size="18"/>Every pull request to main today, including the Copilot cloud agent’s</p>
    <div class="body">
      <ol class="stack">
        <li v-for="l in LAYERS" :key="l.k" :class="[`g-${l.group}`,{hot:hot(l.group),dim:dim(l.group)}]" :style="{top:`${top(l.k)}px`}">
          <span class="ico"><Icon :name="l.icon" :size="22"/></span>
          <span class="txt"><b :class="{mono:l.mono}">{{l.name}}</b><span>{{l.sub}}</span></span>
          <Transition name="swap" mode="out-in"><span :key="l.tag" class="tag" :class="`t-${l.tag}`">{{l.word}}</span></Transition>
        </li>
      </ol>
      <div class="rail">
        <div class="br" :class="{hot:hot('review'),dim:dim('review')}" :style="{top:`${top(5)}px`,height:`${2*ROW+GAP}px`}"><span>Calibrated review</span></div>
        <div class="br" :class="{hot:hot('floor'),dim:dim('floor')}" :style="{top:`${top(3)}px`,height:`${2*ROW+GAP}px`}"><span>Deterministic floor</span></div>
        <p class="base" :class="{dim:dim('base')}" :style="{top:`${top(1)}px`,height:`${ROW}px`}"><Icon name="person" :size="18"/><span>Your own pull requests skip this step; the agent’s runs wait.</span></p>
      </div>
    </div>
  </div>
</template>
<style scoped>
.af{display:flex;flex-direction:column;gap:14px;width:100%;height:380px;font-family:var(--font-sans)}
.pr{display:flex;align-items:center;gap:8px;margin:0;font:560 18px/1.2 var(--font-sans);color:var(--steel)}
.body{position:relative;flex:1;display:grid;grid-template-columns:1fr 330px;gap:22px}
.stack,.rail{position:relative;margin:0;padding:0;list-style:none}
li{position:absolute;left:0;right:0;height:60px;display:grid;grid-template-columns:40px 1fr auto;align-items:center;gap:14px;padding:0 16px 0 12px;
  border:1px solid var(--border);border-radius:8px;background:var(--carbon);transition:opacity 220ms ease,border-color 220ms ease}
.ico{display:grid;place-items:center;width:36px;height:36px;border-radius:50%;background:var(--black);color:var(--steel);transition:color 220ms ease}
.txt{display:flex;flex-direction:column;gap:2px;min-width:0}
.txt b{font:650 21px/1.15 var(--font-sans);color:var(--paper)}
.txt b.mono{font-family:var(--font-mono);font-weight:600}
.txt span{font:500 18px/1.2 var(--font-sans);color:var(--steel);white-space:nowrap}
.g-base{background:var(--black);border-style:dashed}
.g-base .ico{color:var(--paper)}
li.hot{border-color:rgba(95,237,131,.45)}
li.hot .ico{color:var(--green-signal)}
li.dim{opacity:.45}
.tag{display:inline-flex;align-items:center;height:30px;padding:0 12px;border-radius:999px;border:1px solid var(--border);color:var(--steel);font:600 18px/1 var(--font-sans);white-space:nowrap}
.t-req{border-color:var(--paper);color:var(--paper)}
.t-notreq{border:1px dashed var(--danger);color:#ff8a70}
.t-human{border-color:rgba(95,237,131,.45);color:var(--green-signal)}
.br{position:absolute;left:0;right:0;display:flex;align-items:center;gap:14px;transition:opacity 220ms ease}
.br::before{content:'';flex:none;width:16px;height:calc(100% - 12px);border:2px solid var(--border);border-left:0;border-radius:0 8px 8px 0;transition:border-color 220ms ease}
.br span{font:650 21px/1.2 var(--font-sans);color:var(--steel);transition:color 220ms ease}
.br.hot::before{border-color:var(--green-signal)}
.br.hot span{color:var(--paper)}
.br.dim{opacity:.45}
.base{position:absolute;left:0;right:0;display:flex;align-items:center;gap:10px;margin:0;padding-left:30px;font:500 18px/1.3 var(--font-sans);color:var(--steel);transition:opacity 220ms ease}
.base :deep(svg){flex:none}
.base.dim{opacity:.45}
.swap-enter-active{transition:opacity 180ms var(--ease-out),transform 180ms var(--ease-out),filter 180ms var(--ease-out)}
.swap-leave-active{transition:opacity 90ms ease}
.swap-enter-from{opacity:0;transform:scale(.92);filter:blur(3px)}
.swap-leave-to{opacity:0}
@media(prefers-reduced-motion:reduce){.swap-enter-active{transition:opacity 120ms linear}.swap-enter-from{transform:none;filter:none}}
</style>
