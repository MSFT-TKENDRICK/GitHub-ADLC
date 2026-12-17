<script setup lang="ts">
// A question the room answers before the reveal. The presenter's next click reveals; choices can be tapped to vote.
import {computed,ref,watch} from 'vue'
import {useSlideContext} from '@slidev/client'
const props=defineProps<{choices:string[];correct:number[]}>()
const {$clicks,$clicksContext}=useSlideContext()
const revealed=computed(()=>(Number($clicks.value)||0)>=1)
const picked=ref<number|null>(null)
watch(revealed,r=>{if(!r)picked.value=null})
</script>
<template>
  <div class="check" :class="{revealed}">
    <div class="visual"><slot/></div>
    <div class="side">
      <div class="choices" role="group" aria-label="Choose an answer">
        <button v-for="(c,i) in choices" :key="c" type="button" class="choice" :style="{'--i':i}"
          :class="{right:revealed&&correct.includes(i),wrong:revealed&&!correct.includes(i)}"
          :aria-pressed="picked===i" @click.stop="picked=i">
          <span class="key mono" aria-hidden="true">{{'ABCD'[i]}}</span><span class="t">{{c}}</span>
          <span class="mark" aria-hidden="true"><Icon v-if="revealed" :name="correct.includes(i)?'check':'x'" :size="20"/></span>
          <span v-if="revealed" class="sr">{{correct.includes(i)?'correct':'not correct'}}</span>
        </button>
      </div>
      <div class="answer-wrap" aria-live="polite">
        <Transition name="answer"><div v-if="revealed" class="answer"><p class="a-body"><slot name="answer"/></p></div></Transition>
        <button v-if="!revealed" type="button" class="reveal" @click.stop="$clicksContext.current=1">Reveal answer</button>
      </div>
    </div>
  </div>
</template>
<style scoped>
.check{flex:1;min-height:0;display:grid;grid-template-columns:1fr 372px;gap:40px}
.visual{display:flex;min-height:0}
.side{display:flex;flex-direction:column;gap:20px;padding-top:6px}
.choices{display:grid;gap:12px}
.choice{position:relative;display:grid;grid-template-columns:34px 1fr 24px;align-items:center;gap:12px;min-height:60px;padding:10px 16px;text-align:left;
  background:var(--carbon);color:var(--paper);border:1px solid var(--border);border-radius:6px;font:560 21px/1.25 var(--font-sans);cursor:pointer;
  transition:transform 120ms var(--ease-out),border-color 200ms ease,background-color 200ms ease,opacity 200ms ease}
.choice:active{transform:scale(.98)}
.key{display:grid;place-items:center;width:30px;height:30px;border:1px solid var(--gray);border-radius:50%;font-size:15px;color:var(--steel);
  transition:background-color 200ms ease,color 200ms ease,border-color 200ms ease}
.choice[aria-pressed=true]{border-color:var(--blue)}
.choice[aria-pressed=true] .key{background:var(--blue);border-color:var(--blue);color:var(--black)}
.choice.right{border-color:var(--green-signal);background:#123222}
.choice.right .key{background:var(--green-signal);border-color:var(--green-signal);color:var(--black)}
.choice.wrong{opacity:.45}
.mark{color:var(--green-signal)}.wrong .mark{color:var(--steel)}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.answer-wrap{position:relative;min-height:120px}
.answer{display:grid;gap:8px;font:520 23px/1.32 var(--font-sans);color:var(--paper)}
.answer::before{content:"Answer";font:650 15px/1 var(--font-sans);color:var(--green-signal)}
.a-body{margin:0}
.answer :deep(strong){display:block;margin-bottom:8px;color:var(--green-signal)}
.reveal{height:40px;padding:0 16px;border-radius:6px;background:transparent;color:var(--steel);border:1px dashed var(--gray);font:600 17px var(--font-sans);cursor:pointer;
  transition:transform 120ms var(--ease-out),color 160ms ease,border-color 160ms ease}
.reveal:active{transform:scale(.97)}
.choice:focus-visible,.reveal:focus-visible{outline:2px solid var(--blue-pale);outline-offset:2px}
.answer-enter-active{transition:opacity 240ms var(--ease-out),transform 240ms var(--ease-out)}
.answer-enter-from{opacity:0;transform:translateY(8px)}
.revealed .choice.right{animation:settle 240ms var(--ease-out)}
@keyframes settle{0%{transform:scale(.98)}100%{transform:none}}
@media(hover:hover) and (pointer:fine){.choice:hover{border-color:var(--steel)}.reveal:hover{color:var(--paper);border-color:var(--steel)}}
@media(prefers-reduced-motion:reduce){
  .choice,.reveal,.key{transition:opacity 150ms linear,border-color 150ms linear,background-color 150ms linear}
  .choice:active,.reveal:active{transform:none}.revealed .choice.right{animation:none}
  .answer-enter-active{transition:opacity 150ms linear}.answer-enter-from{transform:none}
}
</style>
