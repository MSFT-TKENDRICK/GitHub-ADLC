<script setup lang="ts">
// Close: walk one workflow end to end, stage by stage: what supports it today, and what is missing. Our own repo first.
// Click 1 reveals the missing column; the presenter then asks the room to do the same for their repo.
import {computed} from 'vue'
import {STEPS} from '../data/steps.mjs'
const props=withDefaults(defineProps<{step?:number;rows?:{supports:string;missing:string}[]}>(),{step:0})
const s=computed(()=>Math.min(1,Math.max(0,Number(props.step)||0)))
const DEFAULT=[
  {supports:'Agents write briefs with acceptance criteria',missing:'An owner: the brief waited 32 days'},
  {supports:'Agent runs wait for approval; tests run on every PR',missing:'A green main: Copilot’s fix waits for a person'},
  {supports:'Three reviewer agents, graded by an eval',missing:'A required human review'},
  {supports:'A ruleset requires tests and evals',missing:'Code owners for workflows and evals'},
  {supports:'Failing workflows file issues',missing:'Owners for 14 agent-filed issues'},
]
const ROWS=computed(()=>props.rows??DEFAULT)
</script>
<template>
  <div class="wa" data-label :class="{open:s>=1}">
    <div class="head"><span>Stage</span><span><Icon name="check-circle" :size="18"/>Supports it today</span><span><Icon name="circle-slash" :size="18"/>Missing</span></div>
    <ol>
      <li v-for="(r,i) in ROWS" :key="i" :style="{'--i':i}">
        <b><Icon :name="STEPS[i].icon" :size="20"/>{{STEPS[i].stage}}</b>
        <span class="sup">{{r.supports}}</span>
        <span class="miss">{{r.missing}}</span>
      </li>
    </ol>
  </div>
</template>
<style scoped>
.wa{width:100%}
.head,li{display:grid;grid-template-columns:170px 1fr 1fr;gap:24px;align-items:center}
.head{padding-bottom:10px;border-bottom:1px solid var(--border);font:600 18px var(--font-mono);color:var(--steel);text-transform:uppercase;letter-spacing:.04em}
.head span{display:flex;align-items:center;gap:8px}
.head span:nth-child(2) :deep(svg){color:var(--green-signal)}
ol{list-style:none;margin:0;padding:0}
li{min-height:66px;border-bottom:1px solid var(--border)}
li b{display:flex;align-items:center;gap:10px;font:660 22px var(--font-sans);color:var(--paper)}
li b :deep(svg){color:var(--green-signal)}
.sup{font-size:20px;line-height:1.25;color:var(--paper)}
.miss{font-size:20px;line-height:1.25;color:var(--paper);padding-left:14px;border-left:2px dashed var(--gray);
  opacity:0;transform:translateX(10px);transition:opacity 240ms var(--ease-out),transform 240ms var(--ease-out);transition-delay:calc(var(--i) * 60ms)}
.head span:nth-child(3){opacity:.35;transition:opacity 240ms ease}
.open .miss{opacity:1;transform:none}
.open .head span:nth-child(3){opacity:1}
@media(prefers-reduced-motion:reduce){.miss{transition:opacity 150ms linear;transform:none}}
</style>
