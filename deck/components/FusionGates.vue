<script setup lang="ts">
// Copilot Fusion's three modes, drawn as tiny flows: circles are models, diamonds are the check.
// step 0: the three modes. step 1: the band that connects a per-handoff check to eval-driven delivery.
withDefaults(defineProps<{step?:number}>(),{step:0})
</script>
<template>
  <div class="fg" data-label>
    <ul class="legend" aria-hidden="true">
      <li><svg viewBox="0 0 20 20" width="20" height="20"><rect class="t" x="3" y="3" width="14" height="14"/></svg>Task</li>
      <li><svg viewBox="0 0 20 20" width="20" height="20"><circle class="m" cx="10" cy="10" r="7"/></svg>Model</li>
      <li><svg viewBox="0 0 20 20" width="20" height="20"><polygon class="j" points="10,2 18,10 10,18 2,10"/></svg>Check</li>
    </ul>
    <div class="cards">
      <section class="card" style="animation-delay:0ms">
        <p class="name">Single</p>
        <svg class="dia" viewBox="0 0 300 120" aria-hidden="true">
          <rect class="t" x="4" y="52" width="16" height="16"/>
          <path class="w" d="M20 60 H116"/><polygon class="h" points="116,54 126,60 116,66"/>
          <circle class="m big" cx="150" cy="60" r="24"/>
          <path class="w" d="M174 60 H268"/><polygon class="h" points="268,54 278,60 268,66"/>
          <rect class="r" x="280" y="52" width="16" height="16"/>
        </svg>
        <p class="desc">One model completes the task.</p>
        <p class="foot mono">no check</p>
      </section>
      <section class="card" style="animation-delay:60ms">
        <p class="name">Cascade</p>
        <svg class="dia" viewBox="0 0 300 120" aria-hidden="true">
          <rect class="t" x="4" y="52" width="16" height="16"/>
          <path class="w" d="M20 60 H48"/><polygon class="h" points="48,54 58,60 48,66"/>
          <circle class="m" cx="76" cy="60" r="18"/>
          <path class="w" d="M94 60 H118"/><polygon class="h" points="118,54 128,60 118,66"/>
          <polygon class="j" points="150,38 172,60 150,82 128,60"/>
          <path class="w" d="M172 60 H192 M192 60 V26 H242 M192 60 V94 H212"/>
          <polygon class="h" points="242,20 252,26 242,32"/>
          <path class="ok" d="M258 26 l7 7 l14 -14"/>
          <polygon class="h" points="212,88 222,94 212,100"/>
          <circle class="m big" cx="248" cy="94" r="24"/>
        </svg>
        <p class="desc">An efficient model drafts; a judge accepts it or escalates to a stronger model.</p>
        <p class="foot mono hot">check → accept or escalate</p>
      </section>
      <section class="card" style="animation-delay:120ms">
        <p class="name">Critique</p>
        <svg class="dia" viewBox="0 0 300 120" aria-hidden="true">
          <rect class="t" x="4" y="52" width="16" height="16"/>
          <path class="w" d="M20 60 H40"/><polygon class="h" points="40,54 50,60 40,66"/>
          <circle class="m" cx="70" cy="60" r="20"/>
          <path class="w" d="M90 60 H108 M108 16 V104 M108 16 H130 M108 60 H130 M108 104 H130"/>
          <polygon class="h" points="130,10 140,16 130,22"/><polygon class="h" points="130,54 140,60 130,66"/><polygon class="h" points="130,98 140,104 130,110"/>
          <polygon class="j" points="154,2 168,16 154,30 140,16"/>
          <polygon class="j" points="154,46 168,60 154,74 140,60"/>
          <polygon class="j" points="154,90 168,104 154,118 140,104"/>
          <path class="w" d="M168 16 H190 M168 60 H190 M168 104 H190 M190 16 V104 M190 60 H206"/>
          <polygon class="h" points="206,54 216,60 206,66"/>
          <circle class="m" cx="236" cy="60" r="20"/>
          <path class="w" d="M256 60 H268"/><polygon class="h" points="268,54 278,60 268,66"/>
          <rect class="r" x="280" y="52" width="16" height="16"/>
        </svg>
        <p class="desc">One model drafts; several critique it in parallel; it revises.</p>
        <p class="foot mono hot">checks → revise</p>
      </section>
    </div>
    <div class="band" :class="{on:step>=1}">
      <p class="lhs">A check decides each handoff.</p>
      <Icon name="arrow-right" :size="24"/>
      <p class="rhs">Eval-driven delivery does this for the whole lifecycle.</p>
    </div>
  </div>
</template>
<style scoped>
.fg{display:flex;flex-direction:column;gap:12px;width:100%}
.legend{display:flex;justify-content:flex-end;gap:22px;margin:0;padding:0;list-style:none;font:540 18px/1 var(--font-sans);color:var(--steel)}
.legend li{display:flex;align-items:center;gap:8px}
.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
.card{display:flex;flex-direction:column;gap:10px;min-width:0;padding:18px 20px;border-radius:8px;background:var(--carbon);border:1px solid var(--border);
  animation:enter 300ms var(--ease-out) both}
.name{margin:0;font:680 26px/1.15 var(--font-sans);color:var(--paper)}
.dia{display:block;width:100%;height:112px;overflow:visible}
.desc{margin:0;font:520 20px/1.3 var(--font-sans);color:var(--paper);text-wrap:pretty}
.foot{margin:auto 0 0;padding-top:10px;border-top:1px solid var(--border);font-size:18px;line-height:1.3;color:var(--steel)}
.foot.hot{color:var(--green-signal)}
svg .w{fill:none;stroke:var(--gray);stroke-width:2;stroke-linejoin:round}
svg .h{fill:var(--gray)}
svg .m{fill:var(--black);stroke:var(--steel);stroke-width:2}
svg .m.big{stroke-width:3}
svg .t{fill:var(--gray)}
svg .r{fill:var(--steel)}
svg .j{fill:color-mix(in srgb,var(--green-signal) 22%,var(--black));stroke:var(--green-signal);stroke-width:2;stroke-linejoin:round}
svg .ok{fill:none;stroke:var(--paper);stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.band{display:flex;align-items:center;justify-content:center;gap:16px;margin-top:4px;padding:16px 24px;border-radius:8px;
  background:color-mix(in srgb,var(--green-signal) 8%,var(--black));border:1px solid color-mix(in srgb,var(--green-signal) 45%,var(--border));
  opacity:0;transform:translateY(8px);transition:opacity 260ms var(--ease-out),transform 260ms var(--ease-out)}
.band.on{opacity:1;transform:none}
.band p{margin:0;font:620 22px/1.25 var(--font-sans)}
.band .lhs{color:var(--paper)}
.band .rhs{color:var(--green-signal)}
.band :deep(svg){flex:none;color:var(--green-signal)}
@keyframes enter{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes fade{from{opacity:0}to{opacity:1}}
@media(prefers-reduced-motion:reduce){
  .card{animation:fade 200ms linear both}
  .band{transform:none;transition:opacity 200ms linear}
}
</style>
