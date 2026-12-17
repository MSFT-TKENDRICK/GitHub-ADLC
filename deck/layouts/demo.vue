<script setup lang="ts">
// Recorded demo: a narrow title column on the left; the player fills the rest.
import {computed} from 'vue'
import {useSlideContext} from '@slidev/client'
import {STEPS} from '../data/steps.mjs'
import {EXPORTING} from '../data/export.mjs'
const {$frontmatter}=useSlideContext()
const step=computed(()=>Number($frontmatter.step)||0)
</script>
<template>
  <div class="slidev-layout demo" :class="{export:EXPORTING}" data-beat="demo">
    <Frame :rule="false"/>
    <header>
      <p class="kicker"><Icon name="device-desktop" :size="18"/>Demo<template v-if="step"> · {{STEPS[step-1].stage}}</template></p>
      <h1>{{$frontmatter.title}}</h1>
    </header>
    <slot/>
  </div>
</template>
<style scoped>
header{position:absolute;left:72px;top:58px;width:264px;display:grid;gap:12px}
.kicker{display:flex;align-items:center;gap:8px;color:var(--green-signal);font:620 18px/1.2 var(--font-sans)}
.demo h1{font-size:31px;line-height:1.14;font-weight:680;text-wrap:balance}
/* Export: the title spans the slide; the recording's steps and still sit below it. */
.export header{top:52px;width:1136px}
.export h1{font-size:38px;line-height:1.12}
</style>
