<script setup lang="ts">
// Every "[aw]" issue in MSFT-TKENDRICK/GitHub-ADLC (gh issue list, Dec 11 2026): filed by failing agentic workflows, none assigned.
import {computed} from 'vue'
const props=withDefaults(defineProps<{step?:number}>(),{step:0})
const s=computed(()=>Math.max(0,Math.min(2,Number(props.step)||0)))
const ISSUES:{n:number;name:string;open:boolean;assigned:boolean}[]=[
  {n:2,name:'Adversarial review failed',open:true,assigned:false},
  {n:3,name:'Evidence review failed',open:true,assigned:false},
  {n:21,name:'Feature completeness failed',open:true,assigned:false},
  {n:27,name:'Evidence review failed',open:true,assigned:false},
  {n:28,name:'Adversarial review failed',open:true,assigned:false},
  {n:43,name:'Adversarial review failed',open:true,assigned:false},
  {n:44,name:'Evidence review failed',open:true,assigned:false},
  {n:45,name:'Evidence review: no pricing',open:true,assigned:false},
  {n:46,name:'Adversarial review: no pricing',open:true,assigned:false},
  {n:49,name:'Adversarial review failed',open:true,assigned:false},
  {n:50,name:'Evidence review failed',open:true,assigned:false},
  {n:52,name:'Autoresearch hit rate limit',open:true,assigned:false},
  {n:53,name:'Autoresearch hit rate limit',open:true,assigned:false},
  {n:54,name:'Autoresearch hit rate limit',open:true,assigned:false},
]
const filed=ISSUES.length
const open=ISSUES.filter(i=>i.open).length
const assigned=ISSUES.filter(i=>i.assigned).length
const ISSUE_D=['M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z','M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Z']
</script>
<template>
  <div class="aw" data-label :class="`s${s}`">
    <div class="top">
      <div class="main" :class="{dim:s===2}">
        <p class="stats"><span><b>{{filed}}</b> filed</span><i>·</i><span><b>{{open}}</b> open</span><i>·</i><span class="zero"><b>{{assigned}}</b> assigned</span></p>
        <ul class="grid">
          <li v-for="i in ISSUES" :key="i.n" class="chip">
            <svg class="io" width="18" height="18" viewBox="0 0 16 16" aria-hidden="true"><path v-for="d in ISSUE_D" :key="d" :d="d"/></svg>
            <span class="name">{{i.name}}</span>
            <span class="who" :class="{none:!i.assigned}"/>
          </li>
        </ul>
      </div>
      <aside class="side" :class="{on:s>=1,dim:s===2}">
        <span class="ico"><Icon name="sync" :size="24"/></span>
        <p class="lead">Copilot Automations can propose improvements to their own prompts, for review.</p>
        <p class="fine"><Icon name="lock" :size="18"/>Not used here: it needs a private or internal repository</p>
      </aside>
    </div>
    <div class="band" :class="{on:s>=2}">
      <p class="loop">Close the loop: a failing check becomes a brief.</p>
      <span class="arrow"><Icon name="arrow-right" :size="24"/></span>
      <div class="brief" data-ref>
        <svg class="io" width="20" height="20" viewBox="0 0 16 16" aria-hidden="true"><path v-for="d in ISSUE_D" :key="d" :d="d"/></svg>
        <span class="num">#62</span>
        <span class="txt">Concurrent identical feedback submissions fork the run lineage on Linux — filed from a failing Tests run, assigned to Copilot</span>
        <span class="bot"><Icon name="copilot" :size="20"/></span>
      </div>
    </div>
  </div>
</template>
<style scoped>
.aw{display:flex;flex-direction:column;gap:18px;width:100%;height:380px;font-family:var(--font-sans)}
.top{display:grid;grid-template-columns:1fr 340px;gap:24px;align-items:start}
.main{transition:opacity 220ms ease}
.main.dim,.side.on.dim{opacity:.5}
.stats{display:flex;align-items:baseline;gap:14px;margin:0 0 14px;font:560 20px/1 var(--font-sans);color:var(--steel)}
.stats b{font:650 26px/1 var(--font-mono);color:var(--paper);margin-right:6px}
.stats i{font-style:normal;color:var(--gray)}
.stats .zero b{color:#ff8a70}
.grid{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(7,32px);grid-auto-flow:column;gap:4px 12px;margin:0;padding:0;list-style:none}
.chip{display:flex;align-items:center;gap:10px;padding:0 10px;border:1px solid var(--border);border-radius:6px;background:var(--carbon);min-width:0}
.io{flex:none;fill:var(--green-signal)}
.num{flex:none;width:36px;font:560 18px/1 var(--font-mono);color:var(--steel)}
.name{flex:1;min-width:0;font:500 18px/1 var(--font-sans);color:var(--paper);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.who{flex:none;width:22px;height:22px;border-radius:50%}
.who.none{border:1.5px dashed var(--gray)}
.side{display:flex;flex-direction:column;gap:14px;padding:20px 22px;border:1px solid var(--border);border-radius:8px;background:var(--carbon);
  opacity:0;transform:translateX(10px);transition:opacity 240ms var(--ease-out),transform 240ms var(--ease-out)}
.side.on{opacity:1;transform:none}
.ico{color:var(--green-signal)}
.lead{margin:0;font:560 22px/1.3 var(--font-sans);color:var(--paper)}
.fine{display:flex;align-items:center;gap:8px;margin:0;padding-top:12px;border-top:1px solid var(--border);font:500 18px/1.2 var(--font-sans);color:var(--steel)}
.band{display:grid;grid-template-columns:250px 32px 1fr;gap:16px;align-items:center;
  opacity:0;transform:translateY(10px);transition:opacity 240ms var(--ease-out),transform 240ms var(--ease-out)}
.band.on{opacity:1;transform:none}
.loop{margin:0;font:620 22px/1.25 var(--font-sans);color:var(--paper)}
.arrow{color:var(--green-signal)}
.brief{display:flex;align-items:center;gap:12px;padding:12px 16px;border:1px solid rgba(95,237,131,.45);border-radius:8px;background:rgba(95,237,131,.14)}
.brief .num{width:auto;color:var(--paper)}
.txt{flex:1;font:500 18px/1.3 var(--font-sans);color:var(--paper)}
.bot{flex:none;display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:var(--green-signal);color:var(--black)}
@media(prefers-reduced-motion:reduce){
  .side,.band{transform:none;transition:opacity 150ms linear}
}
</style>
