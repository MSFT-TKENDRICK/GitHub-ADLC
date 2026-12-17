<script setup lang="ts">
// Two-state switch driven by the slide's click: the clicker and the buttons move the same highlight.
import {computed} from 'vue'
import {useSlideContext} from '@slidev/client'
const props=defineProps<{labels:[string,string];name:string}>()
const {$clicks,$clicksContext}=useSlideContext()
const on=computed(()=>(Number($clicks.value)||0)>=1?1:0)
</script>
<template>
  <div class="toggle" role="radiogroup" :aria-label="name" :style="{'--on':on}" @click.stop @pointerdown.stop>
    <i class="hl" aria-hidden="true"/>
    <button v-for="(l,i) in labels" :key="l" type="button" role="radio" :aria-checked="on===i" :class="{on:on===i}"
      @click="$clicksContext.current=i">{{l}}</button>
  </div>
</template>
<style scoped>
.toggle{position:relative;display:inline-grid;grid-template-columns:1fr 1fr;padding:4px;border:1px solid var(--border);border-radius:8px;background:var(--black)}
.hl{position:absolute;top:4px;bottom:4px;left:4px;width:calc(50% - 4px);border-radius:5px;background:var(--paper);
  transform:translateX(calc(var(--on) * 100%));transition:transform 260ms var(--ease-out)}
button{position:relative;z-index:1;height:40px;padding:0 20px;border:0;background:none;color:var(--steel);font:600 19px var(--font-sans);cursor:pointer;
  white-space:nowrap;transition:color 200ms ease,transform 120ms var(--ease-out)}
button.on{color:var(--black)}
button:active{transform:scale(.97)}
button:focus-visible{outline:2px solid var(--blue-pale);outline-offset:2px;border-radius:5px}
@media(hover:hover) and (pointer:fine){button:not(.on):hover{color:var(--paper)}}
@media(prefers-reduced-motion:reduce){.hl{transition:opacity 120ms linear}button:active{transform:none}}
</style>
