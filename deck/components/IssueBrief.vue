<script setup lang="ts">
// Issue #58 as the cloud agent received it: six acceptance criteria, then what decides each one before a merge.
import {computed} from 'vue'
const props=withDefaults(defineProps<{step?:number}>(),{step:0})
const s=computed(()=>Math.max(0,Math.min(2,Number(props.step)||0)))
type By='tests'|'both'|'none'
const ACS:{n:number;text:string;by:By}[]=[
  {n:1,text:'Optional commit override; default unchanged',by:'tests'},
  {n:2,text:'Successor records the reviewed commit',by:'tests'},
  {n:3,text:'New test: HEAD differs from reviewed commit',by:'both'},
  {n:4,text:"A replay doesn't fork a second run",by:'tests'},
  {n:5,text:'Feedback tests pass',by:'tests'},
  {n:6,text:'No edits to protected paths (.github, schemas…)',by:'none'},
]
const BY:Record<By,{icon:string;word:string}>={tests:{icon:'checklist',word:'Tests'},both:{icon:'checklist',word:'Tests + reviewers'},none:{icon:'alert',word:'Nothing yet'}}
</script>
<template>
  <div class="ib" data-label :class="`s${s}`">
    <div class="left">
      <article class="issue" data-ref>
        <p class="id">
          <span class="open"><svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"/><path d="M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Z"/></svg>Open</span>
          <span class="num">#58</span>
        </p>
        <h3>After feedback, the next run should start from the commit the reviewer approved</h3>
        <ul class="meta">
          <li><Icon name="workflow" :size="18"/><span>Filed Nov 9 by a scheduled agentic workflow</span></li>
          <li><Icon name="copilot" :size="18"/><span>Assigned to Copilot Dec 11</span></li>
        </ul>
      </article>
      <p class="legend" :class="{on:s>=1}"><Icon name="beaker" :size="18"/><span>The evals check tests the reviewer agents, not this code.</span></p>
    </div>
    <section class="acs">
      <p class="cols"><span>Acceptance criteria</span><span class="by" :class="{on:s>=1}">Decided by</span></p>
      <ol>
        <li v-for="(a,i) in ACS" :key="a.n" :class="[`by-${a.by}`,{dim:s===2&&a.by!=='none',focus:s===2&&a.by==='none'}]">
          <span class="n">AC{{a.n}}</span>
          <span class="t">{{a.text}}</span>
          <span class="chip" :class="{on:s>=1}" :style="{transitionDelay:s>=1?`${i*60}ms`:'0ms'}"><Icon :name="BY[a.by].icon" :size="18"/>{{BY[a.by].word}}</span>
        </li>
      </ol>
      <p class="note" :class="{on:s===2}">No required check or code owner enforces this yet.</p>
    </section>
  </div>
</template>
<style scoped>
.ib{display:grid;grid-template-columns:350px 1fr;gap:28px;width:100%;height:356px;font-family:var(--font-sans)}
.left{display:flex;flex-direction:column;gap:16px;min-height:0}
.issue{display:flex;flex-direction:column;gap:14px;padding:18px 20px;border:1px solid var(--border);border-radius:8px;background:var(--carbon)}
.id{display:flex;align-items:center;gap:12px;margin:0}
.open{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 12px;border-radius:999px;background:rgba(95,237,131,.14);border:1px solid rgba(95,237,131,.45);color:var(--green-signal);font:620 18px/1 var(--font-sans)}
.num{font:560 20px/1 var(--font-mono);color:var(--steel)}
h3{margin:0;font:650 22px/1.25 var(--font-sans);color:var(--paper);text-wrap:balance}
.meta{display:flex;flex-direction:column;gap:8px;margin:0;padding:0;list-style:none}
.meta li{display:flex;align-items:flex-start;gap:8px;font:500 18px/1.3 var(--font-sans);color:var(--steel)}
.meta li :deep(svg){flex:none;margin-top:2px}
.legend{display:flex;align-items:flex-start;gap:8px;margin:auto 0 0;font:500 18px/1.3 var(--font-sans);color:var(--steel);opacity:0;transform:translateY(6px);transition:opacity 240ms var(--ease-out),transform 240ms var(--ease-out)}
.legend :deep(svg){flex:none;margin-top:2px}
.legend.on{opacity:1;transform:none;transition-delay:360ms}
.acs{display:flex;flex-direction:column;min-width:0}
.cols{display:flex;justify-content:space-between;margin:0 0 6px;padding:0 14px;font:620 18px/28px var(--font-sans);color:var(--steel)}
.cols .by{width:196px;opacity:0;transition:opacity 200ms ease}
.cols .by.on{opacity:1}
ol{margin:0;padding:0;list-style:none;display:grid;gap:4px}
li{display:grid;grid-template-columns:46px 1fr 196px;align-items:center;gap:12px;min-height:44px;padding:0 14px;border-radius:8px;border:1px solid transparent;transition:opacity 220ms ease,background-color 220ms ease,border-color 220ms ease}
.n{font:600 18px/1 var(--font-mono);color:var(--steel)}
.t{font:560 20px/1.25 var(--font-sans);color:var(--paper)}
.chip{justify-self:start;display:inline-flex;align-items:center;gap:8px;height:32px;padding:0 12px;border-radius:999px;border:1px solid rgba(95,237,131,.45);color:var(--paper);font:600 18px/1 var(--font-sans);white-space:nowrap;
  opacity:0;transform:translateX(-8px);transition:opacity 240ms var(--ease-out),transform 240ms var(--ease-out)}
.chip :deep(svg){color:var(--green-signal)}
.chip.on{opacity:1;transform:none}
.by-none .chip{border:1px dashed var(--danger);color:#ff8a70}
.by-none .chip :deep(svg){color:var(--danger)}
li.dim{opacity:.45}
li.focus{background:var(--carbon);border-color:var(--border)}
.note{align-self:flex-end;margin:8px 14px 0 0;padding-left:12px;border-left:2px solid var(--danger);font:560 19px/1.3 var(--font-sans);color:var(--paper);
  opacity:0;transform:translateY(-6px);transition:opacity 220ms var(--ease-out),transform 220ms var(--ease-out)}
.note.on{opacity:1;transform:none;transition-delay:120ms}
@media(prefers-reduced-motion:reduce){
  .chip,.legend,.note{transform:none;transition:opacity 150ms linear}
  .chip.on,.legend.on,.note.on{transition-delay:0ms}
}
</style>
