<script setup lang="ts">
// GitHub runs every stage of delivery, with agents in each.
// focus 0 shows all five stages at full strength; focus k (1..5) emphasizes stage k and dims the rest.
import {computed} from 'vue'
const props=withDefaults(defineProps<{focus?:number}>(),{focus:0})
const f=computed(()=>Math.max(0,Math.min(5,Math.round(Number(props.focus)||0))))
const STAGES=[
  {name:'Plan',icon:'tasklist',surfaces:[
    {icon:'checklist',label:'Issues and statuses'},
    {icon:'apps',label:'Copilot app Projects'},
    {icon:'workflow',label:'Agentic workflows',dfn:true,gloss:'Markdown an agent runs in Actions'}]},
  {name:'Build',icon:'code',surfaces:[
    {icon:'copilot',label:'Copilot cloud agent'},
    {icon:'terminal',label:'IDE, CLI and Copilot app'},
    {icon:'versions',label:'Copilot Fusion'}]},
  {name:'Review',icon:'eye',surfaces:[
    {icon:'comment-discussion',label:'Copilot code review'},
    {icon:'hubot',label:'Custom agents',dfn:true,gloss:'Your own reviewers, defined in Markdown'}]},
  {name:'Ship',icon:'rocket',surfaces:[
    {icon:'play',label:'GitHub Actions'},
    {icon:'shield-lock',label:'Rulesets',dfn:true,gloss:'Merge only when required checks pass'},
    {icon:'git-merge',label:'Agent Merge'}]},
  {name:'Operate',icon:'graph',surfaces:[
    {icon:'clock',label:'Copilot Automations'},
    {icon:'file-diff',label:'Agentic autofix'}]},
]
</script>
<template>
  <div class="pm" data-label>
    <div class="cols">
      <template v-for="(s,k) in STAGES" :key="s.name">
        <span v-if="k" class="chev" aria-hidden="true" :style="{animationDelay:`${k*60}ms`}"><Icon name="chevron-right" :size="22"/></span>
        <section :data-stage="s.name" :class="{on:f===k+1,off:f>0&&f!==k+1}" :style="{animationDelay:`${k*60}ms`}">
          <div class="card">
            <p class="head"><Icon :name="s.icon" :size="24"/>{{s.name}}</p>
            <ul class="list">
              <li v-for="x in s.surfaces" :key="x.label" class="srf" data-surface><Icon :name="x.icon" :size="20"/><span class="lbl"><dfn v-if="x.dfn">{{x.label}}</dfn><template v-else>{{x.label}}</template><small v-if="x.gloss" class="gloss">{{x.gloss}}</small></span></li>
            </ul>
          </div>
        </section>
      </template>
    </div>
    <div class="rail" aria-hidden="true">
      <i class="line"/>
      <template v-for="(s,k) in STAGES" :key="s.name">
        <span v-if="k"/>
        <b class="dot" :class="{on:f===k+1}"/>
      </template>
    </div>
    <p class="rail-label"><Icon name="git-pull-request" :size="20"/>One issue moves left to right; each handoff is a GitHub event you can check.</p>
  </div>
</template>
<style scoped>
.pm{display:flex;flex-direction:column;width:100%;--cols:1fr 28px 1fr 28px 1fr 28px 1fr 28px 1fr}
.cols{display:grid;grid-template-columns:var(--cols);align-items:stretch;margin-top:14px}
section{display:flex;min-width:0;animation:enter 300ms var(--ease-out) both}
.chev{display:flex;justify-content:center;padding-top:26px;color:var(--gray);animation:fade 300ms var(--ease-out) both}
/* The 3px accent is an inner bar the rounded card clips, so it stays straight at the corners. */
.card{position:relative;overflow:hidden;flex:1;display:flex;flex-direction:column;gap:16px;padding:21px 15px 20px;border-radius:8px;
  background:var(--carbon);border:1px solid var(--border);transition:opacity 240ms var(--ease-out)}
.card::before{content:'';position:absolute;left:0;right:0;top:0;height:3px;background:var(--border);transition:background-color 200ms ease}
.head{display:flex;align-items:center;gap:10px;margin:0;font:680 26px/1.15 var(--font-sans);color:var(--paper)}
.head :deep(svg){flex:none;color:var(--green-signal);transition:color 200ms ease}
.list{display:flex;flex-direction:column;gap:16px;margin:0;padding:0;list-style:none}
.srf{display:flex;align-items:flex-start;gap:8px;font:540 20px/1.3 var(--font-sans);color:var(--paper);text-wrap:balance}
.srf :deep(svg){flex:none;margin-top:3px;color:var(--steel)}
.lbl{display:flex;flex-direction:column;gap:2px;min-width:0}
.lbl dfn{font-style:normal;font-weight:650}
.gloss{font:450 18px/1.3 var(--font-sans);color:var(--steel);text-wrap:pretty}
.on .card::before{background:var(--green-signal)}
.off .card{opacity:.45}
.off .head :deep(svg){color:var(--steel)}
.rail{position:relative;display:grid;grid-template-columns:var(--cols);align-items:center;height:28px;margin-top:22px}
.rail .dot{justify-self:center;width:12px;height:12px;border-radius:50%;background:var(--black);border:2px solid var(--steel);position:relative;z-index:1;
  transition:background-color 200ms ease,border-color 200ms ease}
.rail .dot.on{background:var(--green-signal);border-color:var(--green-signal)}
.line{position:absolute;top:50%;height:2px;margin-top:-1px;background:var(--gray);transform-origin:left center;
  left:calc((100% - 112px) / 10);right:calc((100% - 112px) / 10 - 30px);animation:draw 300ms var(--ease-out) 300ms both}
.line::after{content:'';position:absolute;right:-2px;top:-5px;width:12px;height:12px;background:var(--gray);clip-path:polygon(0 0,100% 50%,0 100%)}
.rail-label{display:flex;align-items:center;justify-content:center;gap:10px;margin:14px 0 0;font:540 20px/1.3 var(--font-sans);color:var(--steel);
  animation:fade 240ms var(--ease-out) 360ms both}
.rail-label :deep(svg){flex:none;color:var(--steel)}
@keyframes enter{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes fade{from{opacity:0}to{opacity:1}}
@keyframes draw{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@media(prefers-reduced-motion:reduce){
  section{animation:fade 200ms linear both}
  .line{animation:fade 200ms linear both}
}
</style>
