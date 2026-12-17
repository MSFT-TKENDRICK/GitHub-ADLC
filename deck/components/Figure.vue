<script setup lang="ts">
import {computed} from 'vue'
// Every visual says what it is: a real run, a real file, an illustration or a hypothetical example.
const props=defineProps<{kind:'real'|'data'|'file'|'illustration'|'hypothetical';note?:string}>()
const tag=computed(()=>({real:'Real run',data:'Real data',file:'Real file',illustration:'Illustration',hypothetical:'Hypothetical example'})[props.kind]+(props.note?` · ${props.note}`:''))
</script>
<template>
  <figure class="fig">
    <div class="body"><slot/></div>
    <figcaption data-label data-ref><span class="pill" :class="kind==='real'||kind==='data'||kind==='file'?'outline-green':kind==='illustration'?'gray':'orange'" data-provenance-tag>{{tag}}</span><span class="src"><slot name="source"/></span></figcaption>
  </figure>
</template>
<style scoped>
.fig{margin:0;display:flex;flex-direction:column;gap:12px;min-height:0;flex:1}
.body{position:relative;flex:1;min-height:0}
figcaption{display:flex;align-items:center;gap:10px;font-size:15px;color:var(--steel)}
figcaption .pill{font-size:14px;height:26px}
</style>
