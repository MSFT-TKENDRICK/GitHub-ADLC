<script setup lang="ts">
// Plan rationale: Copilot's pull request for issue #58, file by file, against the criteria that decide it.
// Click 1 maps each file to its criteria; click 2 shows the criterion that held by luck, not by a check.
import {computed} from 'vue'
const props=withDefaults(defineProps<{step?:number}>(),{step:0})
const s=computed(()=>Math.min(2,Math.max(0,Number(props.step)||0)))
const FILES=[
  {path:'src/adlc/runs.py',add:3,del:2,what:'Optional commit override',acs:['AC1']},
  {path:'src/adlc/stages/feedback.py',add:1,del:0,what:'Passes the reviewed commit',acs:['AC2']},
  {path:'tests/l11_feedback/test_apply.py',add:34,del:1,what:'New test: HEAD differs from the reviewed commit',acs:['AC3']},
]
</script>
<template>
  <div class="bd" data-label :class="`s${s}`">
    <header class="pr" data-ref><Icon name="git-pull-request-draft" :size="22"/><b>#60</b><span>Copilot cloud agent · 3 files · +38 −3 · about 3 minutes of agent work</span></header>
    <ol>
      <li v-for="(f,i) in FILES" :key="f.path" :style="{'--i':i}">
        <span class="file mono" :title="f.path"><Icon name="file-code" :size="18"/>{{f.path.split('/').pop()}}</span>
        <span class="delta mono"><i class="add">+{{f.add}}</i><i class="del">−{{f.del}}</i></span>
        <span class="what">{{f.what}}</span>
        <span class="acs"><em v-for="a in f.acs" :key="a" class="ac">{{a}}</em></span>
      </li>
    </ol>
    <p class="held"><Icon name="alert" :size="22"/><span><b>AC6 held:</b> nothing under .github or schemas changed. No check enforced it; the agent just didn’t.</span></p>
  </div>
</template>
<style scoped>
.bd{display:flex;flex-direction:column;gap:18px;width:100%}
.pr{display:flex;align-items:center;gap:12px;font-size:20px;color:var(--steel)}
.pr b{font:680 24px var(--font-sans);color:var(--paper)}
.pr :deep(svg){color:var(--steel)}
ol{list-style:none;margin:0;padding:0;border-top:1px solid var(--border)}
li{display:grid;grid-template-columns:300px 110px 1fr 110px;align-items:center;gap:18px;min-height:74px;border-bottom:1px solid var(--border)}
.file{display:flex;align-items:center;gap:10px;font-size:19px;color:var(--paper)}
.file :deep(svg){flex:none;color:var(--steel)}
.delta{display:flex;gap:12px;font-size:19px}
.delta i{font-style:normal}.add{color:var(--green-signal)}.del{color:var(--steel)}
.what{font-size:20px;line-height:1.25;color:var(--steel)}
.acs{display:flex;justify-content:flex-end;gap:8px}
.ac{font:640 18px var(--font-mono);font-style:normal;padding:4px 10px;border:1px solid var(--green-signal);border-radius:6px;color:var(--green-signal);
  opacity:0;transform:translateX(8px);transition:opacity 220ms var(--ease-out),transform 220ms var(--ease-out);transition-delay:calc(var(--i) * 60ms)}
.s1 .ac,.s2 .ac{opacity:1;transform:none}
.held{display:flex;align-items:center;gap:14px;margin:0;padding:16px 20px;border:1px dashed var(--gray);border-radius:8px;font-size:21px;line-height:1.3;color:var(--paper);
  opacity:0;transform:translateY(8px);transition:opacity 260ms var(--ease-out),transform 260ms var(--ease-out)}
.held :deep(svg){flex:none;color:var(--steel)}
.held b{font-weight:660}
.s2 .held{opacity:1;transform:none}
.s2 li{opacity:.45;transition:opacity 240ms ease}
@media(prefers-reduced-motion:reduce){.ac,.held{transition:opacity 150ms linear;transform:none}}
</style>
