<script setup lang="ts">
// A made-up eval for a different agent: one task, one output check, one blank to fill.
</script>
<template>
  <div data-topic="evals" class="me" data-label>
    <p class="hd"><Icon name="beaker" :size="18"/>Another team's eval</p>
    <section class="task">
      <span class="k">Task</span>
      <b>“Review this pull request and post one comment.”</b>
      <span class="who"><Icon name="copilot" :size="18"/>Agent under test: a review agent</span>
    </section>
    <section class="checks">
      <span class="k">Checks</span>
      <div class="ck ok"><Icon name="check" :size="20"/>A review comment exists</div>
      <div class="ck blank"><span class="q mono">?</span><i aria-hidden="true"/></div>
    </section>
  </div>
</template>
<style scoped>
.me{display:grid;gap:16px;width:100%;align-content:center}
.hd{display:flex;align-items:center;gap:8px;font-size:18px;color:var(--steel);font-weight:600}
section{display:grid;gap:12px;padding:20px 22px;background:var(--carbon);border:1px solid var(--border)}
.k{font-size:15px;font-weight:650;color:var(--steel)}
.task b{font-size:24px;line-height:1.3;font-weight:600}
.who{display:flex;align-items:center;gap:8px;font-size:18px;color:var(--steel)}
.ck{display:flex;align-items:center;gap:12px;font-size:22px;padding:12px 14px;background:var(--black);border:1px solid var(--border)}
.ok :deep(svg){color:var(--green-signal)}
.blank{border-style:dashed;border-color:var(--orange)}
.q{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--orange);color:var(--black);font-weight:700;font-size:17px}
.blank i{flex:1;height:2px;background:repeating-linear-gradient(90deg,var(--gray) 0 8px,transparent 8px 14px)}
</style>
