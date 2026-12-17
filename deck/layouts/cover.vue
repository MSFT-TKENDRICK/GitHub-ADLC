<script setup lang="ts">
import {STEPS} from '../data/steps.mjs'
</script>
<template>
  <div class="slidev-layout cover">
    <Frame :rule="false"/>
    <main>
      <p class="edition" data-eyebrow>{{$frontmatter.eyebrow}}</p>
      <h1>AI-driven SDLC<br><em>with eval-driven delivery</em></h1>
      <p class="premise">Agents propose. Evidence decides.</p>
      <div class="objective"><slot/></div>
    </main>
    <svg class="receipt" viewBox="0 0 1148 40" aria-hidden="true">
      <path class="line" d="M20 22H1118m-12-8 12 8-12 8" fill="none" stroke="var(--steel)"/>
      <rect v-for="(s,i) in STEPS" :key="s.key" class="node" :style="{'--i':i}" :x="18+i*242" y="15" width="14" height="14" fill="var(--black)" stroke="var(--green-signal)"/>
    </svg>
    <ol class="steps" data-label aria-label="The five lifecycle stages and the verb each check performs">
      <li v-for="(s,i) in STEPS" :key="s.key" class="node" :style="{'--i':i,left:`${16+i*243}px`}">
        <b>{{s.stage}}</b>
        <span><dfn v-if="s.key==='build'">{{s.name}}</dfn><template v-else>{{s.name}}</template></span>
      </li>
    </ol>
  </div>
</template>
<style scoped>
main{position:absolute;inset:58px 64px auto}
.edition{color:var(--steel);font-size:23px;font-weight:600}
.cover h1{margin:37px 0 22px;font:500 97px/.99 var(--font-sans);font-variation-settings:"opsz" 72}
.cover h1 em{font-style:normal;color:var(--green-signal);font-size:.87em}
.premise{font-size:32px}
.objective{margin-top:24px;max-width:1030px;color:var(--steel);font-size:25px}
.objective :deep(dfn){font-style:normal;color:var(--paper)}
.receipt{position:absolute;left:64px;top:515px;width:1152px;overflow:visible}
.steps{position:absolute;left:64px;top:557px;width:1152px;height:80px;margin:0;padding:0;list-style:none}
.steps li{position:absolute;top:0;display:grid;gap:4px;white-space:nowrap}
.steps b{font:600 27px/1.1 var(--font-sans);color:var(--paper)}
.steps dfn{font-style:normal}
.steps span{font-size:18px;color:var(--steel)}
/* The loop draws once, left to right, and each step lands on it. */
.line{animation:draw 900ms var(--ease-out) 200ms both}
.node{animation:land 420ms var(--ease-out) both;animation-delay:calc(320ms + var(--i) * 110ms)}
@keyframes draw{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
@keyframes land{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@media(prefers-reduced-motion:reduce){.line,.node{animation:fade 200ms linear both}}
</style>
