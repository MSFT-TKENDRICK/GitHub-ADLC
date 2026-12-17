<script setup lang="ts">
// One eval file, three places to run it. Only the last one sits on the merge decision.
import {computed} from 'vue'
import {useSlideContext} from '@slidev/client'
const {$clicks}=useSlideContext()
const c=computed(()=>Number($clicks.value)||0)
const PLACES=[
  {icon:'copilot',name:'Copilot Evals',how:'While you edit',decides:false},
  {icon:'terminal',name:'Vally CLI',how:'Before you push',decides:false},
  {icon:'workflow',name:'GitHub Actions',how:'On every pull request',decides:true},
]
</script>
<template>
  <div class="ship" data-label :class="{on:c>=1}">
    <section class="src">
      <span class="ico"><Icon name="beaker" :size="30"/></span>
      <b>One eval file</b>
      <span>Tests the agent, not the PR’s code</span>
    </section>
    <div class="fan">
      <div v-for="(p,i) in PLACES" :key="p.name" class="lane" :class="{decides:p.decides}" :style="{'--i':i}">
        <i class="wire" aria-hidden="true"/>
        <div class="place"><Icon :name="p.icon" :size="24"/><div><b>{{p.name}}</b><span>{{p.how}}</span><small v-if="p.decides" class="gloss">Runs a <dfn>suite</dfn>: the evals picked to gate a merge</small></div></div>
        <template v-if="p.decides"><i class="wire tail" aria-hidden="true"/>
          <div class="merge"><span class="req">Evals check · required by a ruleset</span><span class="btn">Merge only if it passes</span></div></template>
        <span v-else class="hint">Feedback for one person</span>
      </div>
    </div>
  </div>
</template>
<style scoped>
.ship{display:grid;grid-template-columns:240px 1fr;align-items:center;gap:0;height:100%}
.src{display:grid;gap:10px;justify-items:start;padding:24px;background:var(--carbon);border:1px solid var(--green-signal)}
.ico{color:var(--green-signal)}
.src b{font-size:26px}.src span{font-size:19px;color:var(--steel)}
.fan{display:grid;gap:26px}
.lane{position:relative;display:grid;grid-template-columns:56px 300px 56px 1fr;align-items:center}
/* Trunk: one vertical line from the eval file to every place it runs. */
.lane::before{content:"";position:absolute;left:0;width:2px;top:-13px;bottom:-13px;background:var(--border)}
.lane:first-child::before{top:50%}.lane:last-child::before{bottom:50%}
.wire{height:2px;background:var(--border)}
.place{display:flex;align-items:center;gap:14px;padding:14px 18px;background:var(--carbon);border:1px solid var(--border);color:var(--steel)}
.place b{display:block;font-size:22px;color:var(--paper)}
.place span{font-size:17px}
.place .gloss{display:block;margin-top:4px;font-size:18px;line-height:1.3;color:var(--steel)}
.place .gloss dfn{font-style:normal;font-weight:650;color:var(--paper)}
.hint{grid-column:3 / -1;padding-left:20px;font-size:18px;color:var(--gray)}
.merge{display:flex;flex-direction:column;gap:8px;padding:14px 18px;border:1px solid var(--border);background:var(--black)}
.req{font-size:16px;font-weight:650;color:var(--steel)}
.btn{font-size:20px;font-weight:650;color:var(--steel)}
.decides .wire{background:var(--border)}
.on .decides .wire{background:var(--green-signal);transform-origin:left;animation:wire 280ms var(--ease-out) both}
.on .decides .tail{animation-delay:200ms}
.on .decides .place{border-color:var(--green-signal);color:var(--green-signal);transition:border-color 200ms ease,color 200ms ease}
.on .merge{border-color:var(--green-signal);transition:border-color 200ms ease 260ms}
.on .merge .req{color:var(--green-signal);transition:color 200ms ease 260ms}
.on .merge .btn{color:var(--paper);transition:color 200ms ease 260ms}
.on .lane:not(.decides){opacity:.45;transition:opacity 260ms ease}
@keyframes wire{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@media(prefers-reduced-motion:reduce){.on .decides .wire{animation:none}}
</style>
