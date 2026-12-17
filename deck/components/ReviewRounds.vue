<script setup lang="ts">
// PR #17 under three reviewer agents: each round's verdicts, the fixes between them, and the vote that decides a block.
import {computed} from 'vue'
const props=withDefaults(defineProps<{step?:number}>(),{step:0})
const s=computed(()=>Math.max(0,Math.min(4,Number(props.step)||0)))
type V='pass'|'block'|'abstain'
const WHO=[{name:'Security',icon:'shield-lock'},{name:'Performance',icon:'zap'},{name:'Accessibility',icon:'eye'}]
const ROUNDS:{n:number;time:string;votes:[V,string][];note:string;blocks:number}[]=[
  {n:1,time:'20:03',votes:[['pass','pass'],['block','1 high'],['block','1 high, 1 medium']],note:'',blocks:2},
  {n:2,time:'20:55',votes:[['block','1 high'],['block','1 high'],['block','1 high']],note:'New high findings, e.g. an unpinned CDN script',blocks:3},
  {n:3,time:'22:34',votes:[['pass','pass'],['pass','pass'],['pass','pass']],note:'',blocks:0},
]
// A run on a merge from main also landed between rounds 2 and 3 (21:34): pass, pass, abstain.
const MERGE:V[]=['pass','pass','abstain']
const ICON:Record<V,string>={pass:'check-circle-fill',block:'x-circle-fill',abstain:'circle'}
const result=(b:number)=>b?`${b} of 3 block`:'0 block'
</script>
<template>
  <div class="rr" data-label :class="`s${s}`">
    <div class="grid" :class="{dim:s===4}">
      <div class="labels">
        <span class="head"/>
        <span v-for="w in WHO" :key="w.name" class="cell who"><Icon :name="w.icon" :size="18"/>{{w.name}}</span>
        <span class="note"/>
        <span class="res lbl">Result</span>
      </div>
      <template v-for="(r,i) in ROUNDS" :key="r.n">
        <div v-if="i===1" class="gap g1" :class="{on:s>=2}"><span class="head"><span class="node"><Icon name="git-commit" :size="18"/>fix</span></span></div>
        <div v-if="i===2" class="gap g2" :class="{on:s>=3}">
          <div class="mrg">
            <span class="head"><span class="node"><Icon name="git-merge" :size="18"/>merge</span></span>
            <span v-for="(v,k) in MERGE" :key="k" class="cell" :class="`v-${v}`"><Icon :name="ICON[v]" :size="18"/></span>
            <span class="note time">21:34</span>
            <span class="res"><span class="pill ok small">0 block</span></span>
          </div>
          <div class="fixcol"><span class="head"><span class="node"><Icon name="git-commit" :size="18"/>fix</span></span></div>
        </div>
        <section class="round" :class="{on:s>=r.n,now:s===r.n}">
          <span class="head"><b>Round {{r.n}}</b><span class="time">{{r.time}} UTC</span></span>
          <span v-for="([v,d],k) in r.votes" :key="k" class="cell show" :class="`v-${v}`" :style="{transitionDelay:s>=r.n?`${k*60}ms`:'0ms'}">
            <Icon :name="ICON[v]" :size="20"/><span class="d">{{d}}</span>
          </span>
          <span class="note show" :style="{transitionDelay:s>=r.n?'180ms':'0ms'}">{{r.note}}</span>
          <span class="res show" :style="{transitionDelay:s>=r.n?'220ms':'0ms'}"><span class="pill" :class="r.blocks?'bad':'ok'"><Icon :name="r.blocks?'x':'check'" :size="18"/>{{result(r.blocks)}}</span></span>
        </section>
      </template>
    </div>
    <div class="foot">
      <p class="adv"><Icon name="info" :size="18"/><span>Advisory here: the verdicts didn't gate the merge.</span></p>
      <aside class="p59" :class="{on:s===4}">
        <span class="shield"><Icon name="shield-lock" :size="24"/></span>
        <p data-ref><b>PR #59:</b> the security reviewer found a high-severity issue (a write-capable token in the workflow). Only 1 of 3 voted to block; 2 were needed. Merged with no human review.</p>
      </aside>
    </div>
  </div>
</template>
<style scoped>
.rr{display:flex;flex-direction:column;gap:16px;width:100%;height:366px;font-family:var(--font-sans)}
.grid{position:relative;display:grid;grid-template-columns:172px 1fr 76px 1fr 160px 1fr;transition:opacity 220ms ease}
.grid.dim{opacity:.5}
.labels,.round,.mrg,.fixcol{display:grid;grid-template-rows:44px repeat(3,44px) 52px 44px}
.head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.cell{display:flex;align-items:center;gap:10px}
.note{display:flex;align-items:center;font:500 18px/1.25 var(--font-sans);color:var(--steel);text-wrap:balance}
.res{display:flex;align-items:center}
.who{font:600 20px/1 var(--font-sans);color:var(--paper)}
.who :deep(svg){color:var(--steel)}
.lbl{font:560 18px/1 var(--font-sans);color:var(--steel)}
.round{position:relative;padding:0 14px;border:1px dashed var(--border);border-radius:8px;background:var(--black);opacity:.4;transition:opacity 220ms ease,border-color 220ms ease}
.round.on{opacity:1;border-style:solid;background:var(--carbon)}
.round.now{border-color:rgba(95,237,131,.45)}
.round .head{border-bottom:1px solid var(--border)}
.round .head b{font:650 20px/1 var(--font-sans);color:var(--paper)}
.time{font:500 18px/1 var(--font-mono);color:var(--steel)}
.show{opacity:0;transform:translateY(6px);transition:opacity 240ms var(--ease-out),transform 240ms var(--ease-out)}
.round.on .show{opacity:1;transform:none}
.d{font:560 18px/1 var(--font-sans);color:var(--steel)}
.v-pass :deep(svg){color:var(--green-signal)}
.v-block :deep(svg){color:var(--danger)}
.v-block .d{color:#ff8a70}
.v-abstain :deep(svg){color:var(--gray)}
.pill{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 12px;border-radius:999px;border:1px solid var(--border);font:620 18px/1 var(--font-sans);white-space:nowrap}
.pill.bad{border-color:var(--danger);color:#ff8a70}
.pill.ok{border-color:rgba(95,237,131,.45);color:var(--green-signal)}
.pill.small{padding:0 8px}
.gap{position:relative;display:flex;justify-content:center;align-items:flex-start}
.gap::before{content:'';position:absolute;left:0;right:0;top:21px;height:2px;background:var(--border)}
.gap>*{opacity:0;transition:opacity 220ms ease}
.gap.on>*{opacity:1}
.g1>.head{height:44px}
.g2{justify-content:space-evenly}
.mrg .head,.mrg .cell,.mrg .note,.mrg .res,.fixcol .head{justify-content:center}
.mrg .note{font-family:var(--font-mono)}
.node{position:relative;display:inline-flex;align-items:center;gap:5px;padding:0 6px;background:var(--black);font:560 18px/1 var(--font-sans);color:var(--steel)}
.foot{display:grid;grid-template-columns:290px 1fr;gap:24px;align-items:start}
.adv{display:flex;align-items:flex-start;gap:8px;margin:0;padding-top:4px;font:560 18px/1.3 var(--font-sans);color:var(--steel)}
.adv :deep(svg){flex:none;margin-top:2px}
.p59{display:flex;align-items:flex-start;gap:14px;padding:14px 18px;border:1px solid var(--danger);border-radius:8px;background:var(--carbon);
  opacity:0;transform:translateY(8px);transition:opacity 240ms var(--ease-out),transform 240ms var(--ease-out)}
.p59.on{opacity:1;transform:none}
.shield{flex:none;color:var(--danger);margin-top:2px}
.p59 p{margin:0;font:500 18px/1.3 var(--font-sans);color:var(--paper)}
.p59 b{font-weight:680}
@media(prefers-reduced-motion:reduce){
  .show,.p59{transform:none;transition:opacity 150ms linear}
  .round.on .show{transition-delay:0ms!important}
}
</style>
