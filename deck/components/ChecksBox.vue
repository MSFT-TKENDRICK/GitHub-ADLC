<script setup lang="ts">
// GitHub's merge box, reduced to what decides the merge: each check's status, whether it is required, and the button.
import {computed} from 'vue'
type Status='pass'|'fail'|'notrun'|'skip'|'pending'|'unknown'
type Row={name:string;status:Status;required?:boolean;detail?:string;focus?:boolean}
// status: what the checks report (header icon). merge: what the merge button allows. GitHub shows them separately.
// 'unknown' is the neutral state a question shows before its reveal, so the box doesn't give the answer away.
const props=defineProps<{rows:Row[];merge:'allowed'|'blocked'|'unknown';title?:string;note?:string;status?:'pass'|'fail'|'pending'|'unknown'}>()
const head=computed(()=>props.status??(props.merge==='allowed'?'pass':props.merge==='blocked'?'fail':'unknown'))
const ICON:Record<Status,string>={pass:'check',fail:'x',notrun:'stop',skip:'skip',pending:'dot-fill',unknown:'circle'}
const WORD:Record<Status,string>={pass:'Passed',fail:'Failed',notrun:'Did not run',skip:'Skipped',pending:'Expected · waiting for status',unknown:'Status not shown yet'}
</script>
<template>
  <div class="box" data-label :class="[`m-${merge}`,`h-${head}`]">
    <header>
      <span class="state" aria-hidden="true"><Transition name="swap" mode="out-in"><Icon :key="head" :name="head==='pass'?'check':head==='fail'?'x':'dot-fill'" :size="22"/></Transition></span>
      <Transition name="swap" mode="out-in"><b :key="title">{{title}}</b></Transition>
    </header>
    <ul>
      <li v-for="r in rows" :key="r.name" :class="[`s-${r.status}`,{focus:r.focus}]">
        <span class="ico" aria-hidden="true"><Transition name="swap" mode="out-in"><Icon :key="r.status" :name="ICON[r.status]" :size="18"/></Transition></span>
        <span class="name">{{r.name}}</span>
        <Transition name="swap" mode="out-in"><span :key="String(r.required)" class="req" :class="{on:r.required}">{{r.required?'Required':'Optional'}}</span></Transition>
        <Transition name="swap" mode="out-in"><span :key="r.status+(r.detail??'')" class="word">{{r.detail??WORD[r.status]}}</span></Transition>
      </li>
    </ul>
    <footer>
      <span class="btn"><i class="fill" aria-hidden="true"/><Transition name="swap" mode="out-in">
        <span :key="merge" class="lbl">{{merge==='allowed'?'Merge pull request':merge==='blocked'?'Merging is blocked':'Merge pull request?'}}</span></Transition></span>
      <Transition name="swap" mode="out-in"><span v-if="note" :key="note" class="note">{{note}}</span></Transition>
    </footer>
  </div>
</template>
<style scoped>
.box{width:100%;border:1px solid var(--border);border-radius:8px;background:var(--black);overflow:hidden;font-size:21px}
header{display:flex;align-items:center;gap:14px;padding:16px 20px;border-bottom:1px solid var(--border)}
header b{font-weight:650;font-size:22px}
.state{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;color:var(--black);background:var(--gray);transition:background-color 220ms ease}
.h-pass .state{background:var(--green-signal)}
.h-fail .state{background:var(--danger)}
.h-pending .state{background:var(--orange)}
ul{display:grid}
li{display:grid;grid-template-columns:28px 1fr auto 236px;align-items:center;gap:14px;padding:13px 20px;border-bottom:1px solid var(--carbon);transition:background-color 220ms ease}
li.focus{background:#1b211d}
.ico{display:grid;place-items:center;color:var(--steel)}
.s-pass .ico{color:var(--green-signal)}.s-fail .ico{color:var(--danger)}.s-notrun .ico,.s-pending .ico{color:var(--orange)}.s-skip .ico{color:var(--steel)}
.name{font-weight:600}
.req{font-size:15px;font-weight:600;height:26px;display:inline-flex;align-items:center;padding:0 10px;border-radius:999px;border:1px solid var(--border);color:var(--steel)}
.req.on{border-color:var(--paper);color:var(--paper)}
.word{color:var(--steel);font-size:19px;text-align:right}
.s-fail .word{color:#ff8a70}.s-notrun .word,.s-pending .word{color:var(--orange)}
footer{display:flex;align-items:center;gap:16px;padding:16px 20px}
.btn{position:relative;height:46px;padding:0 20px;display:inline-flex;align-items:center;border-radius:6px;overflow:hidden;border:1px solid var(--border);color:var(--steel);font-weight:650;font-size:20px}
.btn .fill{position:absolute;inset:0;background:var(--green);opacity:0;transition:opacity 240ms ease}
.m-allowed .btn{color:var(--black);border-color:var(--green)}
.m-allowed .btn .fill{opacity:1}
.m-blocked .btn{color:#ff8a70;border-color:var(--danger)}
.lbl{position:relative}
.note{font-size:18px;color:var(--steel)}
.swap-enter-active{transition:opacity 180ms var(--ease-out),transform 180ms var(--ease-out),filter 180ms var(--ease-out)}
.swap-leave-active{transition:opacity 90ms ease}
.swap-enter-from{opacity:0;transform:scale(.92);filter:blur(3px)}
.swap-leave-to{opacity:0}
@media(prefers-reduced-motion:reduce){.swap-enter-active{transition:opacity 120ms linear}.swap-enter-from{transform:none;filter:none}}
</style>
