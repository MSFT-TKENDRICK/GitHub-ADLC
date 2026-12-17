<script setup lang="ts">
// Hold the eval still, change one line of the agent, rerun. Each click adds the next piece.
import {computed} from 'vue'
import {useSlideContext} from '@slidev/client'
const {$clicks}=useSlideContext()
const c=computed(()=>Number($clicks.value)||0)
</script>
<template>
  <div data-topic="evals" class="fz" data-label>
    <section class="exam">
      <span class="lock"><Icon name="lock" :size="26"/></span>
      <b>The eval</b>
      <span>4 tasks · 14 checks</span>
      <span class="pill gray">Frozen: not edited between runs</span>
    </section>
    <section class="change" :class="{on:c>=1}">
      <p class="hd"><Icon name="file-diff" :size="18"/>Agent file · the only change</p>
      <pre class="mono"><span class="del">- tools: ['read', 'search']</span>
<span class="add">+ tools: ['read', 'search', <mark>'edit'</mark>]</span></pre>
      <span class="why">Lets the reviewer write its own verdict file</span>
    </section>
    <section class="result" :class="{on:c>=2}">
      <div class="score before"><span class="k">Run 4<br><dfn>baseline</dfn></span><b class="mono">0<small>/4</small></b></div>
      <Icon name="arrow-right" :size="28" class="to"/>
      <div class="score after"><span class="k">Run 5<br>same eval</span><b class="mono">4<small>/4</small></b></div>
    </section>
  </div>
</template>
<style scoped>
.fz{display:grid;grid-template-columns:.8fr 1.3fr 1.1fr;gap:28px;align-items:stretch;height:100%}
section{display:grid;align-content:center;gap:14px;padding:24px;background:var(--carbon);border:1px solid var(--border)}
.exam{justify-items:start}
.lock{display:grid;place-items:center;width:56px;height:56px;border-radius:50%;background:var(--black);border:1px solid var(--steel);color:var(--paper)}
.exam b{font-size:28px}
.exam>span:not(.lock):not(.pill){font-size:20px;color:var(--steel)}
.exam .pill{font-size:14px}
.hd{display:flex;align-items:center;gap:8px;font-size:18px;color:var(--steel);font-weight:600}
pre{margin:0;padding:14px 16px;background:#0b0e0c;border:1px solid var(--border);font-size:19px;line-height:1.8;white-space:pre}
.del{color:#ff8a70}.add{color:var(--green-signal)}
mark{background:#123222;color:var(--green-signal);padding:1px 4px;border-radius:3px}
.why{font-size:20px;color:var(--paper)}
.result{grid-template-columns:1fr auto 1fr;align-items:center;justify-items:center;gap:12px}
.score{display:grid;gap:6px;justify-items:center;text-align:center}
.k{font-size:17px;color:var(--steel);max-width:150px}
.k dfn{font-style:normal;color:var(--paper);font-weight:650}
.score b{font-size:76px;line-height:1;font-weight:650}
.score small{font-size:30px;color:var(--steel)}
.before b{color:#ff8a70}.after b{color:var(--green-signal)}
.to{color:var(--steel)}
.change,.result{opacity:0;transform:translateX(-12px);transition:opacity 240ms var(--ease-out),transform 280ms var(--ease-out)}
.change.on,.result.on{opacity:1;transform:none}
.result .after{opacity:0;transform:translateY(8px);transition:opacity 240ms var(--ease-out) 220ms,transform 280ms var(--ease-out) 220ms}
.result.on .after{opacity:1;transform:none}
@media(prefers-reduced-motion:reduce){.change,.result,.result .after{transform:none;transition:opacity 150ms linear}}
</style>
