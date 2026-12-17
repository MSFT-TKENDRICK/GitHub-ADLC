<script setup lang="ts">
</script>

<template>
  <div class="slidev-layout content">
    <Frame :stage="$frontmatter.stage" />
    <div class="wrap">
      <p v-if="$frontmatter.eyebrow" class="eyebrow">{{ $frontmatter.eyebrow }}</p>
      <h2><slot name="title" /></h2>
      <div class="main"><slot /></div>
    </div>
  </div>
</template>

<style scoped>
.wrap { position: absolute; left: var(--margin); right: var(--margin); top: 56px; bottom: 76px; display: flex; flex-direction: column; gap: 10px; }
.content :deep(h2) { max-width: 880px; }
.main { flex: 1; min-height: 0; margin-top: 14px; }
</style>
