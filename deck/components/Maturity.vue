<script setup lang="ts">
import { computed } from 'vue'
import { CLAIMS } from '../data/claims.mjs'

// A release-status chip whose text and colour come from the source ledger, never from the slide author.
const props = defineProps<{ id: string; label?: string; name?: string }>()
const claim = computed(() => (CLAIMS as Record<string, any>)[props.id])
const tone = computed(() => {
  const s = String(claim.value?.status ?? '').toLowerCase()
  if (!s) return 'red'
  if (s.includes('preview') || s.includes('mixed')) return 'orange'
  if (s.includes('no ga label') || s === 'available') return 'blue'
  if (s.startsWith('ga')) return 'green'
  if (s === 'oss') return 'violet'
  return 'gray'
})
</script>

<template>
  <span class="pill mat" :class="tone"><span v-if="name" class="nm">{{ name }} ·</span><span>{{ label ?? claim?.status ?? `?${id}` }}</span><Cite :id="id" /></span>
</template>

<style scoped>
.mat { gap: 4px; white-space: nowrap; margin-left: 0; }
.mat .nm { opacity: 0.85; font-weight: 500; }
.mat :deep(sup.cite) { color: inherit; margin-left: 4px; }
</style>
