<script setup lang="ts">
// One claim, one visual. The kicker shows the lifecycle stage and its verb.
import {computed} from 'vue'
import {useSlideContext} from '@slidev/client'
import {STEPS} from '../data/steps.mjs'
const {$frontmatter}=useSlideContext()
const step=computed(()=>Number($frontmatter.step)||0)
const kicker=computed(()=>$frontmatter.eyebrow??(step.value?`${STEPS[step.value-1].stage} · ${STEPS[step.value-1].name}`:''))
</script>
<template>
  <div class="slidev-layout lesson" :data-beat="$frontmatter.beat">
    <Frame :rule="false"/>
    <article>
      <header>
        <p class="kicker"><span v-if="step" class="where" aria-hidden="true"><i v-for="n in 5" :key="n" :class="{past:n<step,now:n===step}"/></span>{{kicker}}</p>
        <h1>{{$frontmatter.title}}</h1>
      </header>
      <div class="stage"><slot/></div>
    </article>
  </div>
</template>
<style scoped>
article{position:absolute;left:72px;right:72px;top:46px;bottom:60px;display:flex;flex-direction:column;gap:26px}
header{display:grid;gap:10px}
.kicker{display:flex;align-items:center;gap:12px;color:var(--green-signal);font:620 18px/1.2 var(--font-sans)}
.where{display:inline-flex;gap:5px}
.where i{width:18px;height:4px;border-radius:2px;background:var(--border)}
.where i.past{background:var(--steel)}
.where i.now{background:var(--green-signal)}
.lesson h1{font-size:46px;line-height:1.08;font-weight:680;max-width:1100px;text-wrap:balance}
.stage{flex:1;min-height:0;display:flex;flex-direction:column}
.lesson :deep(.take){font:520 24px/1.3 var(--font-sans);color:var(--steel);max-width:1000px}
.lesson :deep(.take strong),.lesson :deep(dfn){font-style:normal;color:var(--paper);font-weight:650}
</style>
