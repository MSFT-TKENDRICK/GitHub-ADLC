<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'

// Slidev disables its shortcuts while a BUTTON or A has focus, so a mouse click on a gate or replay button would
// leave the presenter's arrow keys dead. Drop focus after pointer clicks only (detail > 0); keyboard activation keeps it.
const release = (e: MouseEvent) => {
  if (e.detail === 0) return
  const el = (e.target as HTMLElement | null)?.closest?.('button, a') as HTMLElement | null
  if (el) requestAnimationFrame(() => el.blur())
}
onMounted(() => document.addEventListener('click', release, true))
onBeforeUnmount(() => document.removeEventListener('click', release, true))
</script>

<template>
  <Pacing />
</template>
