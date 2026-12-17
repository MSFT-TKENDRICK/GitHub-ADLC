<script setup lang="ts">
// Chapter opener: the lifecycle stage, the verb its check performs, the question it answers, and where it sits.
import {computed} from 'vue'
import {useSlideContext} from '@slidev/client'
import {STEPS} from '../data/steps.mjs'
import {CLIPS} from '../data/clips.mjs'
const {$frontmatter}=useSlideContext()
const n=computed(()=>Number($frontmatter.chapter)||1)
const step=computed(()=>STEPS[n.value-1])
const clip=computed(()=>(CLIPS as any)[step.value.key])
const len=computed(()=>{const s=Math.round(clip.value?.durationSec??0);return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`})
</script>
<template>
  <div class="slidev-layout section" :data-chapter="n">
    <Frame :rule="false"/>
    <main>
      <p class="part">AI-driven SDLC <span>/</span> Stage {{n}} of 5</p>
      <h1 :data-stage="step.stage">{{step.stage}}</h1>
      <p class="verb"><Icon :name="step.icon" :size="26"/>{{step.name}}<span>{{step.gloss}}</span></p>
      <p class="question">{{step.question}}</p>
      <figure class="plate" data-label>
        <b>{{step.job}}</b>
        <span class="demo"><Icon name="device-desktop" :size="18"/>Recorded demo · {{len}}</span>
      </figure>
      <div class="strip"><LoopMap mode="strip" :current="n"/></div>
    </main>
  </div>
</template>
<style scoped>
main{position:absolute;inset:84px 72px 96px;display:flex;flex-direction:column;align-items:flex-start}
.part{color:var(--green-signal);font:580 27px var(--font-mono)}
.part span{color:var(--gray);margin:0 12px}
.section h1{margin-top:34px;font:560 112px/1 var(--font-sans);font-variation-settings:"opsz" 72}
.verb{display:flex;align-items:center;gap:12px;margin-top:18px;font:640 34px var(--font-sans);color:var(--green-signal)}
.verb span{font:500 24px var(--font-mono);color:var(--steel)}
.verb span::before{content:'· ';color:var(--gray)}
.question{margin-top:22px;max-width:700px;font-size:34px;line-height:1.25;color:var(--steel)}
.plate{position:absolute;top:96px;right:0;width:360px;margin:0;padding:24px 26px;display:grid;gap:14px;background:var(--carbon);border-top:3px solid var(--green-signal);
  animation:plate 360ms var(--ease-out) 140ms both}
.ico{color:var(--green-signal)}
.plate b{font-size:28px;line-height:1.2;font-weight:620}
.demo{display:flex;align-items:center;gap:8px;padding-top:12px;border-top:1px dashed var(--gray);font-size:20px;color:var(--steel)}
.strip{width:100%;margin-top:auto}
@keyframes plate{from{opacity:0}to{opacity:1}}
@media(prefers-reduced-motion:reduce){.plate{animation:none}}
</style>
