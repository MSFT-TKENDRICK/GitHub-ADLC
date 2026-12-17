<script setup lang="ts">
import { computed } from 'vue'
import { ICONS } from '../data/icons.mjs'

const props = withDefaults(defineProps<{ name: string; size?: number; color?: string }>(), { size: 24, color: 'currentColor' })
const icon = computed(() => (ICONS as Record<string, { w: number; h: number; paths: { d: string }[] }>)[props.name])
</script>

<template>
  <svg
    v-if="icon"
    :data-icon="name"
    :width="size"
    :height="size"
    :viewBox="`0 0 ${icon.w} ${icon.h}`"
    :fill="color"
    aria-hidden="true"
    style="flex: none; display: block"
  >
    <path v-for="(p, i) in icon.paths" :key="i" :d="p.d" />
  </svg>
  <span v-else style="color: #FE4C25; font-family: var(--font-mono); font-size: 12px">[no icon: {{ name }}]</span>
</template>
