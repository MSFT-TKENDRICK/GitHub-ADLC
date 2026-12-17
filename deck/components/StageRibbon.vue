<script setup lang="ts">
import { STAGES, SCOPE_LABEL } from '../data/stages.mjs'

defineProps<{ active?: string }>()
</script>

<template>
  <ol class="ribbon" aria-label="SDLC stage">
    <li
      v-for="(s, i) in STAGES"
      :key="s.id"
      :class="['stage', { on: active === s.id }]"
      :title="`${s.label}: ${SCOPE_LABEL[s.scope as keyof typeof SCOPE_LABEL]}`"
      :aria-current="active === s.id ? 'step' : undefined"
    >
      <Icon :name="s.icon" :size="14" />
      <span>{{ s.label }}</span>
      <span class="dot" :data-scope="s.scope" aria-hidden="true" />
    </li>
  </ol>
</template>

<style scoped>
.ribbon { display: flex; gap: 6px; list-style: none; margin: 0; padding: 0; }
.stage {
  display: inline-flex; align-items: center; gap: 6px; height: 28px; padding: 0 10px; border-radius: 999px;
  font-size: 12px; font-weight: 600; color: #909692; border: 1px solid #3A413C; background: transparent;
  transition: opacity 200ms var(--ease-out);
}
.stage.on { color: #101411; background: #5FED83; border-color: #5FED83; }
.dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; opacity: 0.35; }
.dot[data-scope='demo'] { opacity: 1; }
.dot[data-scope='platform'] { opacity: 0.6; }
</style>
