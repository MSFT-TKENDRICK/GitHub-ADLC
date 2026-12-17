<script setup lang="ts">
// A made-up pull request that changed both the agent and the exam, then reported a better score.
</script>
<template>
  <div data-topic="evals" class="tc" data-label>
    <p class="hd"><Icon name="git-pull-request" :size="18"/>Your pull request · 2 files changed</p>
    <div class="file"><Icon name="file-diff" :size="20"/><div><b>Agent file</b><span>Reviewer may now write files</span></div><span class="tag ok">intended</span></div>
    <div class="file warn"><Icon name="file-diff" :size="20"/><div><b>Eval file</b><span>One task prompt reworded</span></div><span class="tag">also changed</span></div>
    <div class="res"><span>Eval result on this branch</span><b class="mono">4<small>/4</small></b></div>
  </div>
</template>
<style scoped>
.tc{display:grid;gap:14px;width:100%;align-content:center}
.hd{display:flex;align-items:center;gap:8px;font-size:18px;color:var(--steel);font-weight:600}
.file{display:grid;grid-template-columns:24px 1fr auto;align-items:center;gap:14px;padding:16px 18px;background:var(--carbon);border:1px solid var(--border);color:var(--steel)}
.file b{display:block;font-size:22px;color:var(--paper)}
.file span{font-size:18px}
.warn{border-color:var(--orange)}
.warn :deep(svg){color:var(--orange)}
.tag{font-size:14px;font-weight:650;padding:3px 10px;border-radius:999px;border:1px solid var(--orange);color:var(--orange)}
.tag.ok{border-color:var(--green-signal);color:var(--green-signal)}
.res{display:flex;align-items:baseline;justify-content:space-between;padding:16px 18px;border:1px solid var(--border);font-size:20px;color:var(--steel)}
.res b{font-size:52px;line-height:1;color:var(--green-signal)}
.res small{font-size:22px;color:var(--steel)}
</style>
