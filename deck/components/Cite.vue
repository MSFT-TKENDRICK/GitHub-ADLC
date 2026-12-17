<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { CLAIMS } from '../data/claims.mjs'

const props = defineProps<{ id: string }>()
const open = ref(false)
const flip = ref(false)
const el = ref<HTMLElement | null>(null)
const claim = computed(() => (CLAIMS as Record<string, any>)[props.id])

// Keep the popover on screen: measure the placed popover and align it to the cite's right edge when it would overflow.
async function show() {
  open.value = true
  flip.value = false
  await nextTick()
  const pop = el.value?.querySelector('.pop') as HTMLElement | null
  if (pop && pop.getBoundingClientRect().right > window.innerWidth - 8) flip.value = true
}
</script>

<template>
  <sup
    ref="el"
    class="cite focusable"
    :data-url="claim?.url"
    tabindex="0"
    :aria-label="claim ? `Source ${claim.n}: ${claim.title}` : `Missing source ${id}`"
    @mouseenter="show"
    @mouseleave="open = false"
    @focus="show"
    @blur="open = false"
  >
    <template v-if="claim">{{ claim.n }}</template>
    <template v-else><span style="color: #FE4C25">?{{ id }}</span></template>
    <span v-if="open && claim" class="pop" :class="{ flip }" role="tooltip">
      <b>{{ claim.title }}</b>
      <span class="meta">{{ claim.date }} · {{ claim.status }}</span>
      <span class="url">{{ claim.url }}</span>
    </span>
  </sup>
</template>

<style scoped>
sup { position: relative; cursor: help; }
.cite + .cite { margin-left: 0; }
.cite + .cite::before { content: ","; margin-right: 1px; }
.pop {
  position: absolute; left: 0; bottom: 1.6em; z-index: 20; width: 340px; padding: 10px 12px; border-radius: 6px;
  white-space: normal; text-align: left; font-weight: 400;
  background: #101411; border: 1px solid #3A413C; box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
  display: flex; flex-direction: column; gap: 4px; font-family: var(--font-sans); font-size: 13px; line-height: 1.35; color: #F2F5F3;
  animation: fade 140ms linear both;
}
.pop.flip { left: auto; right: 0; }
.pop b { font-weight: 700; }
.meta { color: #B6BFB8; font-size: 12px; }
.url { color: #5FED83; font-family: var(--font-mono); font-size: 11px; overflow-wrap: anywhere; word-break: break-all; }
</style>
