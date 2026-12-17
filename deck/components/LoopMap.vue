<script setup lang="ts">
// The lifecycle loop: five stages, each with the verb its check performs. 'full' teaches it, 'strip' shows where a chapter sits, 'actions' is Monday's checklist.
import {computed} from 'vue'
import {STEPS} from '../data/steps.mjs'
const props=withDefaults(defineProps<{mode?:'full'|'strip'|'actions';current?:number;focus?:number}>(),{mode:'full',current:0,focus:0})
const done=(i:number)=>props.current>0&&i<props.current-1
const lit=(i:number)=>props.current===i+1
// Spotlight: steps already covered stay readable; only the ones still ahead recede.
const ahead=(i:number)=>props.focus>0&&i+1>props.focus
// Section strip: the green line grows from the previous step to this one.
const from=computed(()=>Math.max(0,props.current-2)/4),to=computed(()=>Math.max(0,props.current-1)/4)
</script>
<template>
  <div class="loop" data-label :class="[mode,{spot:mode!=='strip'&&focus>0}]" :style="{'--from':from,'--to':to}" role="img"
    :aria-label="mode==='strip'?`Stage ${current} of 5: ${STEPS[current-1]?.stage}`:mode==='actions'?'Monday checklist: Plan, Build, Review, Ship, Operate':'Plan, Build, Review, Ship, Operate, then back to Plan'">
    <div class="steps">
    <div class="rail" aria-hidden="true"><i class="base"/><i v-if="mode==='strip'" class="progress"/></div>
    <ol>
      <li v-for="(s,i) in STEPS" :key="s.key" :class="{done:done(i),lit:lit(i),on:focus===i+1,ahead:ahead(i)}" :style="{'--i':i}">
        <span class="node"><Icon v-if="mode!=='strip'||lit(i)" :name="s.icon" :size="mode==='strip'?18:28"/><Icon v-else-if="done(i)" name="check" :size="16"/></span>
        <span class="num mono">{{s.stage}}</span>
        <b>{{mode==='strip'?s.stage:s.name}}</b>
        <span v-if="mode==='full'" class="tool mono">{{s.tool}}</span>
        <span v-if="mode==='actions'" class="pill owner" :class="s.owner==='PM'?'blue':s.owner==='Developer'?'violet':'gray'">{{s.owner}}</span>
        <span v-if="mode==='full'" class="job">{{s.job}}</span>
          <span v-if="mode==='full'" class="waf"><b>WAF</b>{{s.waf}}<Cite :id="s.wafId" /></span>
        <span v-else-if="mode==='actions'" class="act">{{s.monday}}</span>
      </li>
    </ol>
    </div>
    <svg v-if="mode==='full'" class="back" viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true">
      <path d="M998 0V40H2V6" fill="none" stroke="var(--gray)" stroke-width="2" vector-effect="non-scaling-stroke"/>
      <path d="M-6 18 2 4 10 18" fill="none" stroke="var(--gray)" stroke-width="2" vector-effect="non-scaling-stroke"/>
    </svg>
    <p v-if="mode==='full'" class="again"><Icon name="sync" :size="18"/>What Operate finds becomes the next Plan</p>
    <p v-else-if="mode==='actions'" class="again done"><Icon name="check" :size="18"/>Done when a check, not a person’s memory, decides every handoff</p>
  </div>
</template>
<style scoped>
.loop{position:relative;width:100%}
.full,.actions{height:100%;display:flex;flex-direction:column;justify-content:center}
.steps{position:relative}
ol{position:relative;display:grid;grid-template-columns:repeat(5,1fr);list-style:none;margin:0;padding:0}
li{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;padding:0 10px}
.node{position:relative;z-index:1;display:grid;place-items:center;width:68px;height:68px;border-radius:50%;background:var(--carbon);border:2px solid var(--green-signal);color:var(--green-signal)}
.num{font-size:15px;letter-spacing:.06em;text-transform:uppercase;color:var(--steel);margin-top:8px}
li b{font:680 30px/1.1 var(--font-sans);color:var(--paper)}
.job{font-size:20px;line-height:1.3;color:var(--steel);max-width:200px;text-wrap:balance}
.waf{display:block;max-width:210px;margin-top:10px;font:500 18px/1.3 var(--font-sans);color:var(--paper);text-align:center;text-wrap:balance}
.waf b{display:inline-block;margin-right:6px;vertical-align:2px;font:600 12px/1 var(--font-mono);letter-spacing:.04em;color:var(--green-signal);border:1px solid currentColor;border-radius:4px;padding:3px 5px}
.act{font-size:20px;line-height:1.3;color:var(--paper);max-width:206px;text-wrap:pretty}
.tool{margin:2px 0 4px;font-size:14px;color:var(--steel);border:1px solid var(--border);border-radius:4px;padding:2px 8px}
.owner{margin:2px 0 4px;font-size:15px}
.rail{position:absolute;left:10%;right:10%;top:34px;height:2px}
.rail i{position:absolute;inset:0;transform-origin:left}
.base{background:var(--border)}
.back{position:relative;display:block;flex:none;margin:14px 10% 0;width:80%;height:46px;overflow:visible}
.again{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:4px;font-size:19px;color:var(--steel)}
.again.done{color:var(--paper);font-weight:600}.again.done svg{color:var(--green-signal)}
/* Teaching entrance: the path draws left to right and each step lands on it. */
.full .base,.actions .base{animation:draw 700ms var(--ease-out) both}
.full li,.actions li{animation:land 480ms var(--ease-out) both;animation-delay:calc(120ms + var(--i) * 70ms)}
.full .back,.actions .back,.full .again,.actions .again{animation:fade 400ms var(--ease-out) both;animation-delay:620ms}
@keyframes draw{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
@keyframes land{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes fade{from{opacity:0}to{opacity:1}}
/* Presenter spotlight: one step at a time, the rest recede. */
li>*{transition:opacity 240ms ease}
.node{transition:background-color 240ms ease,color 240ms ease,opacity 240ms ease}
.spot li.ahead>*{opacity:.32}
.spot li.on .node{background:var(--green-signal);color:var(--black)}
/* Section strip */
.strip .node{width:40px;height:40px;border-color:var(--gray);color:var(--steel);background:var(--black)}
.strip .rail{top:20px}
.strip .num{display:none}
.strip li b{font-size:22px;font-weight:600;color:var(--steel)}
.strip li.done .node{border-color:var(--green-signal);color:var(--green-signal)}
.strip li.lit .node{background:var(--green-signal);border-color:var(--green-signal);color:var(--black);animation:arrive 420ms var(--ease-out) 380ms both}
.strip li.lit b{color:var(--paper)}
.progress{background:var(--green-signal);transform:scaleX(var(--to));animation:advance 560ms cubic-bezier(.77,0,.175,1) 120ms both}
@keyframes advance{from{transform:scaleX(var(--from))}to{transform:scaleX(var(--to))}}
@keyframes arrive{from{transform:scale(.86);opacity:.5}to{transform:none;opacity:1}}
@media(prefers-reduced-motion:reduce){
  .full .base,.actions .base,.full li,.actions li,.back,.again,.progress,.strip li.lit .node{animation:fade 200ms linear both!important;animation-delay:0ms!important}
}
</style>
