<script setup lang="ts">
// Every source the slides cite, by number; nothing uncited. Status and date are in each link's tooltip.
import {computed} from 'vue'
import {CLAIMS} from '../data/claims.mjs'
import {EXPORTING} from '../data/export.mjs'
import {citedIds} from '../data/cited.mjs'
const RAW=import.meta.glob(['../slides.md','../components/*.vue','../layouts/*.vue','../data/*.mjs'],{query:'?raw',import:'default',eager:true}) as Record<string,string>
const files=(dir:string)=>Object.fromEntries(Object.entries(RAW).filter(([p])=>p.startsWith(`../${dir}/`)).map(([p,t])=>[p.replace(/^.*\/|\.\w+$/g,''),String(t)]))
const ids=citedIds(String(RAW['../slides.md']),files('components'),files('layouts'),files('data'))
const cited=computed(()=>Object.entries(CLAIMS as Record<string,any>).filter(([k])=>ids.has(k)).map(([,c])=>c).sort((a,b)=>a.n-b.n))
const isWaf=(c:any)=>/github\/github-well-architected\//.test(c.url)
</script>
<template>
  <div class="slidev-layout sources">
    <Frame :rule="false"/>
    <article>
      <p class="kicker">Sources · {{EXPORTING?'click a source to open it':'hover or focus a link for its address'}} · <span class="waf">WAF</span> links point at exact lines</p>
      <h1>Sources</h1>
      <ol :class="{dense:cited.length>40}">
        <li v-for="c in cited" :key="c.n" data-ref><a :href="c.url" target="_blank" rel="noopener" data-control :title="`${c.url}\n${c.status} · ${c.date}`">
          <span class="n mono">{{c.n}}</span><span class="t">{{c.title}}</span><span v-if="isWaf(c)" class="waf">WAF</span></a></li>
      </ol>
    </article>
  </div>
</template>
<style scoped>
article{position:absolute;left:72px;right:72px;top:46px;bottom:64px;display:flex;flex-direction:column;gap:10px}
.kicker{color:var(--green-signal);font:620 18px/1.2 var(--font-sans)}
.sources h1{font-size:46px;font-weight:680}
ol{list-style:none;margin:0;padding:0;column-count:2;column-gap:40px;min-height:0}
li{break-inside:avoid;border-bottom:1px solid var(--carbon)}
a{display:grid;grid-template-columns:30px 1fr auto;column-gap:8px;align-items:baseline;padding:1px 0;color:var(--paper);border:0;transition:color 160ms ease}
.n{color:var(--green-signal);font-size:16px;line-height:1.25}
.t{font-size:17px;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* More than 40 sources: tighter rows keep two columns above the footer. */
.dense .t{font-size:15px;line-height:1.2}
.dense .n{font-size:14px;line-height:1.2}
.waf{font:600 12px/1 var(--font-mono);letter-spacing:.04em;color:var(--steel);border:1px solid var(--border);border-radius:4px;padding:3px 5px}
.kicker .waf{color:var(--green-signal);border-color:currentColor}
a:focus-visible{outline:2px solid var(--blue-pale);outline-offset:2px}
@media(hover:hover) and (pointer:fine){a:hover .t{color:var(--green-signal)}}
</style>
