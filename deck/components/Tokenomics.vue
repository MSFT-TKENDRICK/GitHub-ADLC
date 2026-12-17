<script setup lang="ts">
// The Tokenomics Foundation ladder: each rung is a cost a different audience can act on.
// step 0: the ladder. step 1: cost per task, with one measured reviewer run. step 2: the task unit to track, credits per accepted change.
// The Foundation is explicit that pull requests are outputs, so an accepted change stays on the task rung, not the outcome rung.
import {computed} from 'vue'
const props=withDefaults(defineProps<{step?:number}>(),{step:0})
const s=computed(()=>Math.max(0,Math.min(2,Math.round(Number(props.step)||0))))
const hot=computed(()=>s.value>=1?2:0)
const RUNGS=[
  {n:1,title:'Cost per token',sub:'AI credits: 1 credit = $0.01, priced per model',who:'Engineers',h:150},
  {n:2,title:'Cost per task',sub:'Credits per accepted change, not per run',who:'Product leads',h:168},
  {n:3,title:'Cost per outcome',sub:'What changed for users; a merge is an output',who:'Business leads',h:186},
  {n:4,title:'Value',sub:'Revenue, margin, speed a CFO can defend',who:'Executives',h:204},
]
const MAX=148
const RUNS=[
  {label:'Model: auto',credits:148,value:'148 credits ≈ $1.48'},
  {label:'Pinned model',credits:4.86,value:'4.86 credits ≈ $0.05'},
]
</script>
<template>
  <div class="tk" data-label>
    <ol class="ladder">
      <li v-for="(r,i) in RUNGS" :key="r.n" :style="{animationDelay:`${i*60}ms`}">
        <div class="block" :class="{hot:hot===r.n,dim:hot>0&&hot!==r.n}" :style="{height:`${r.h}px`}">
          <p class="title"><span class="num mono">{{r.n}}</span>{{r.title}}</p>
          <p class="sub">{{r.sub}}</p>
          <p class="who"><Icon name="person" :size="18"/>{{r.who}}</p>
        </div>
      </li>
    </ol>
    <div class="panels">
      <section class="data" :class="{show:s>=1,live:s===1,dim:s>=2}">
        <p class="ptitle">One reviewer workflow on one pull request: credits per run</p>
        <div class="bars">
          <template v-for="(b,i) in RUNS" :key="b.label">
            <span class="blabel">{{b.label}}</span>
            <span class="track"><i class="bar" :style="{width:`${b.credits/MAX*100}%`,transitionDelay:`${120+i*70}ms`}"/></span>
            <span class="bval mono">{{b.value}}</span>
          </template>
        </div>
        <p class="note">About 30× cheaper per run. <b>Did quality hold? Not measured.</b></p>
      </section>
      <section class="outcome" :class="{show:s>=2}">
        <p class="otitle"><Icon name="check-circle-fill" :size="24"/>Credits per accepted change</p>
        <p class="oline">Rerun the same eval before you switch models.</p>
      </section>
    </div>
    <p class="foot"><Icon name="info" :size="18"/>Token costs are often only 10–25% of the total cost of AI.<Cite id="tokenomics" /></p>
  </div>
</template>
<style scoped>
.tk{display:flex;flex-direction:column;gap:16px;width:100%;padding-top:10px}
.ladder{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;align-items:end;margin:0;padding:0;list-style:none}
.ladder li{min-width:0;animation:enter 300ms var(--ease-out) both}
.block{position:relative;overflow:hidden;display:flex;flex-direction:column;gap:6px;padding:15px 16px 12px;border-radius:8px;
  background:var(--carbon);border:1px solid var(--border);transition:opacity 240ms var(--ease-out)}
.block::before{content:'';position:absolute;left:0;right:0;top:0;height:3px;background:var(--border);transition:background-color 200ms ease}
.block.hot::before{background:var(--green-signal)}
.block.dim{opacity:.45}
.title{display:flex;align-items:baseline;gap:10px;margin:0;font:680 22px/1.2 var(--font-sans);color:var(--paper);transition:color 200ms ease}
.num{font-size:18px;color:var(--steel)}
.block.hot .title,.block.hot .num{color:var(--green-signal)}
.sub{margin:0;font:500 18px/1.3 var(--font-sans);color:var(--steel);text-wrap:pretty}
.who{display:flex;align-items:center;gap:8px;margin:auto 0 0;font:600 18px/1.2 var(--font-sans);color:var(--paper)}
.who :deep(svg){flex:none;color:var(--steel)}
.panels{display:grid;grid-template-columns:1.55fr 1fr;gap:16px;align-items:stretch}
.data,.outcome{position:relative;overflow:hidden;display:flex;flex-direction:column;gap:12px;padding:15px 18px 14px;border-radius:8px;
  opacity:0;transform:translateY(8px);transition:opacity 260ms var(--ease-out),transform 260ms var(--ease-out)}
.data{background:var(--carbon);border:1px solid var(--border)}
.data::before{content:'';position:absolute;left:0;right:0;top:0;height:3px;background:var(--border);transition:background-color 200ms ease}
.data.live::before{background:var(--green-signal)}
.data.show,.outcome.show{opacity:1;transform:none}
.data.show.dim{opacity:.45}
.ptitle{margin:0;font:620 20px/1.25 var(--font-sans);color:var(--paper)}
.bars{display:grid;grid-template-columns:132px 1fr auto;align-items:center;column-gap:14px;row-gap:10px}
.blabel{font:560 18px/1.2 var(--font-sans);color:var(--paper);white-space:nowrap}
.track{position:relative;height:26px;border-radius:4px;background:color-mix(in srgb,var(--border) 45%,transparent)}
.bar{position:absolute;left:0;top:0;bottom:0;min-width:4px;border-radius:4px;background:var(--steel);transform-origin:left center;
  transform:scaleX(0);transition:transform 300ms var(--ease-out)}
.data.show .bar{transform:scaleX(1)}
.bval{font-size:18px;color:var(--paper);white-space:nowrap}
.note{margin:0;font:500 20px/1.3 var(--font-sans);color:var(--steel)}
.note b{font-weight:680;color:var(--paper)}
.outcome{justify-content:center;background:color-mix(in srgb,var(--green-signal) 8%,var(--black));border:1px solid color-mix(in srgb,var(--green-signal) 45%,var(--border))}
.otitle{display:flex;align-items:center;gap:10px;margin:0;font:680 24px/1.2 var(--font-sans);color:var(--green-signal)}
.otitle :deep(svg){flex:none}
.oline{margin:0;font:520 20px/1.3 var(--font-sans);color:var(--paper);text-wrap:balance}
.foot{display:flex;align-items:center;gap:8px;margin:0;font:500 18px/1.3 var(--font-sans);color:var(--steel)}
.foot :deep(svg){flex:none}
@keyframes enter{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes fade{from{opacity:0}to{opacity:1}}
@media(prefers-reduced-motion:reduce){
  .ladder li{animation:fade 200ms linear both}
  .data,.outcome{transform:none;transition:opacity 200ms linear}
  .bar{transform:none;transition:none}
}
</style>
