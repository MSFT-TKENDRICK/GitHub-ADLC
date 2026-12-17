<script setup lang="ts">
// Thesis: the share of pull requests on GitHub that started with an agent, March vs September 2026, on one 0–50% scale.
// step 0: the two bars. step 1: the Octoverse line about review.
withDefaults(defineProps<{step?:number}>(),{step:0})
const MAX=50
const TICKS=[0,10,20,30,40,50]
const ROWS=[
  {when:'March 2026',v:17,label:'17%',tone:'past'},
  {when:'September 2026',v:40,label:'40%+',tone:'now'},
]
const pct=(v:number)=>`${v/MAX*100}%`
</script>
<template>
  <div class="as" data-label>
    <div class="chart">
      <div class="grid" aria-hidden="true"><i v-for="t in TICKS" :key="t" :style="{left:pct(t)}"/></div>
      <template v-for="(r,i) in ROWS" :key="r.when">
        <p class="when" :class="r.tone" :style="{gridRow:i+1}">{{r.when}}</p>
        <div class="track" :class="r.tone" :style="{gridRow:i+1}">
          <i class="bar" :style="{width:pct(r.v),animationDelay:`${60+i*70}ms`}"/>
          <b class="val mono" :style="{left:pct(r.v),animationDelay:`${300+i*70}ms`}">{{r.label}}</b>
        </div>
      </template>
      <div class="axis mono" aria-hidden="true"><span v-for="t in TICKS" :key="t" :style="{left:pct(t)}">{{t}}%</span></div>
    </div>
    <p class="cap">of pull requests on GitHub started with an agent</p>
    <blockquote class="quote" :class="{on:step>=1}">
      <p>“Review is how developers shape what comes back.”</p>
      <cite>Octoverse 2026</cite>
    </blockquote>
  </div>
</template>
<style scoped>
.as{display:flex;flex-direction:column;width:100%;padding-top:28px}
.chart{position:relative;display:grid;grid-template-columns:220px 1fr;grid-template-rows:64px 64px 30px;column-gap:24px;row-gap:18px;padding-right:56px}
.grid{grid-column:2;grid-row:1 / 3;position:relative;pointer-events:none}
.grid i{position:absolute;top:-6px;bottom:-6px;width:1px;background:var(--border)}
.when{grid-column:1;align-self:center;margin:0;font:620 24px/1.2 var(--font-sans);color:var(--steel)}
.when.now{color:var(--paper)}
.track{grid-column:2;position:relative}
.bar{position:absolute;left:0;top:0;bottom:0;border-radius:0 6px 6px 0;transform-origin:left center;
  animation:grow 420ms var(--ease-out) both}
.past .bar{background:var(--gray)}
.now .bar{background:var(--green-signal)}
.val{position:absolute;top:50%;margin-left:16px;font:700 40px/1 var(--font-mono);font-style:normal;white-space:nowrap;
  transform:translateY(-50%);animation:show 200ms var(--ease-out) both}
.past .val{color:var(--paper)}
.now .val{color:var(--green-signal)}
.axis{grid-column:2;grid-row:3;position:relative;font-size:18px;color:var(--gray)}
.axis span{position:absolute;top:2px;transform:translateX(-50%);white-space:nowrap}
.cap{margin:14px 0 0 244px;font:560 26px/1.3 var(--font-sans);color:var(--paper)}
.quote{margin:40px 0 0;padding:4px 0 4px 22px;border-left:2px solid var(--green-signal);display:flex;flex-direction:column;gap:8px;
  opacity:0;transform:translateY(8px);transition:opacity 260ms var(--ease-out),transform 260ms var(--ease-out)}
.quote.on{opacity:1;transform:none}
.quote p{margin:0;font:640 34px/1.25 var(--font-sans);color:var(--paper)}
.quote cite{font:500 18px/1.3 var(--font-sans);font-style:normal;color:var(--steel)}
@keyframes grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes show{from{opacity:0}to{opacity:1}}
@media(prefers-reduced-motion:reduce){
  .bar{animation:show 200ms linear both}
  .quote{transform:none;transition:opacity 200ms linear}
}
</style>
