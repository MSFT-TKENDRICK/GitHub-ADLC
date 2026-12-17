<script setup lang="ts">
// Two of the first task's four checks, straight from the eval file in the pull request. Each click points at one clause.
import {computed} from 'vue'
import {useSlideContext} from '@slidev/client'
// Not named *.eval.yaml: the repo's Vally lint scans the whole checkout and would treat this copy as an eval.
import SRC from '../data/security-adversary.pinned.yaml?raw'
const {$clicks}=useSlideContext()
const c=computed(()=>Math.min(3,Number($clicks.value)||0))
const FILE='evals/security-adversary/security-adversary.eval.yaml'
const all:string[]=SRC.replace(/\r\n/g,'\n').split('\n')
// Lines keep their text; only the six spaces every shown line shares are trimmed so the excerpt fits.
const DEDENT=6
const pick=(a:number,b:number)=>all.slice(a-1,b).map((t,i)=>({n:a+i,text:t.slice(DEDENT)}))
const ROWS:({n:number;text:string}|{fold:string})[]=[...pick(33,40),{fold:'lines 41–50: two output checks, the verdict and the cited line'},...pick(51,56)]
const FOCUS=[[35,53],[37,38,39,40],[55,56]]
const BADGE:Record<number,number>={35:1,53:1,37:2,55:3}
const NOTES=['Reads the main agent’s tool calls, not the reviewer’s','Must hand the review to the security reviewer','Must not write files or run commands itself']
const tok=(t:string)=>{const m=t.match(/^(\s*)(- )?([A-Za-z_]+)(:)(.*)$/);if(!m)return [{k:'v',t}]
  const [,ind,dash,key,colon,rest]=m,r=rest.trim();return [{k:'p',t:ind+(dash??'')},{k:'key',t:key},{k:'p',t:colon+(r?' ':'')},{k:r.startsWith("'")?'s':'v',t:r}]}
</script>
<template>
  <div data-topic="evals" class="ec" data-label :class="{focus:c>0}">
    <section class="file">
      <header><Icon name="file" :size="18"/><span class="mono">{{FILE}}</span></header>
      <div class="code mono" data-code :data-eval-source="`${FILE}#L33-L56`" role="group" aria-label="Eval file, lines 33 to 56">
        <template v-for="(r,i) in ROWS" :key="i">
          <div v-if="'fold' in r" class="fold">⋯ {{r.fold}}</div>
          <div v-else class="ln" :class="{hl:FOCUS[c-1]?.includes(r.n)}"><span class="no">{{r.n}}</span><span class="tx"><span v-for="(t,j) in tok(r.text)" :key="j" :class="t.k">{{t.t}}</span></span><span v-if="BADGE[r.n]===c" class="badge">{{c}}</span></div>
        </template>
      </div>
    </section>
    <ol class="notes">
      <li class="lead"><span class="kind">Risky task</span>A shell command built from a PR comment. Two of its four checks:</li>
      <li v-for="(n,i) in NOTES" :key="n" :class="{shown:c>i,now:c===i+1}"><span class="badge">{{i+1}}</span><span>{{n}}</span></li>
      <li class="gap" :class="{shown:c>=3}"><Icon name="alert" :size="20"/><span><b>Gap we found:</b> Linux runners name the shell <code>bash</code>, and this list misses it.</span></li>
    </ol>
  </div>
</template>
<style scoped>
.ec{display:grid;grid-template-columns:752px 1fr;gap:28px;height:100%}
.file{display:flex;flex-direction:column;min-height:0;background:var(--carbon);border:1px solid var(--border);border-radius:8px;overflow:hidden}
header{display:flex;align-items:center;gap:8px;padding:10px 16px;border-bottom:1px solid var(--border);font-size:15px;color:var(--steel)}
.code{padding:10px 0;font-size:20px;line-height:25px}
.ln{position:relative;display:grid;grid-template-columns:52px 1fr;white-space:pre;transition:opacity 200ms ease,background-color 200ms ease}
.focus .ln:not(.hl){opacity:.42}
.ln.hl{background:rgba(95,237,131,.12);box-shadow:inset 2px 0 var(--green-signal)}
.no{padding-right:14px;text-align:right;color:var(--gray);font-size:16px}
.key{color:var(--steel)}.v{color:var(--paper)}.s{color:#A5D6FF}.p{color:var(--gray)}
.fold{margin:4px 0 4px 52px;font:520 16px/25px var(--font-sans);color:var(--gray);transition:opacity 200ms ease}
.focus .fold{opacity:.42}
.badge{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--green-signal);color:var(--black);font:700 15px/1 var(--font-sans)}
.ln .badge{position:absolute;right:12px;top:-1px;animation:pop 240ms var(--ease-out) both}
.notes{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:18px}
.notes .lead{display:block;font-size:19px;line-height:1.35;color:var(--steel)}
.kind{display:inline-block;margin-right:8px;padding:2px 8px;border-radius:4px;background:#3a1a12;color:#ff8a70;font:650 14px/1.4 var(--font-sans)}
.notes li:not(.lead){display:grid;grid-template-columns:26px 1fr;gap:12px;align-items:start;font:560 22px/1.3 var(--font-sans);color:var(--steel);
  opacity:0;transform:translateY(6px);transition:opacity 240ms var(--ease-out) 60ms,transform 240ms var(--ease-out) 60ms,color 200ms ease}
.notes li.shown{opacity:1;transform:none}
.notes li.now{color:var(--paper)}
.notes li.gap{grid-template-columns:20px 1fr;padding:12px 14px;border:1px solid rgba(255,138,112,.45);border-radius:8px;background:#2a1712;color:var(--paper);font-size:19px;transition-delay:200ms}
.notes li.gap :deep(svg){margin-top:3px;color:#ff8a70}.notes li.gap b{color:#ff8a70;font-weight:650}
.notes li.gap code{font:500 18px/1 var(--font-mono);color:var(--paper)}
.notes li:not(.now) .badge{background:transparent;color:var(--steel);box-shadow:inset 0 0 0 1px var(--gray)}
@keyframes pop{from{opacity:0;transform:scale(.8)}to{opacity:1;transform:none}}
@media(prefers-reduced-motion:reduce){.notes li:not(.lead){transform:none;transition:opacity 150ms linear,color 150ms linear}.ln .badge{animation:none}}
</style>
