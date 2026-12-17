<script setup lang="ts">
import { computed } from 'vue'
import { useNav } from '@slidev/client'

defineProps<{ stage?: string; rule?: boolean; label?: string }>()
const { currentPage, total } = useNav()
const page = computed(() => String(currentPage.value).padStart(2, '0'))
const count = computed(() => String(total.value).padStart(2, '0'))
</script>

<template>
  <div class="gh-frame" aria-hidden="false">
    <div v-if="rule !== false" class="gh-rule" />
    <div v-if="stage" class="ribbon-pos"><StageRibbon :active="stage" /></div>
    <footer class="gh-footer">
      <span class="label">{{ label ?? 'AI-driven SDLC · Eval-driven delivery on GitHub' }}</span>
      <span class="right">
        <span class="num">{{ page }} / {{ count }}</span>
        <span class="cell"><Icon name="mark-github" :size="22" color="#FFFFFF" /></span>
      </span>
    </footer>
  </div>
</template>

<style scoped>
.ribbon-pos { position: absolute; right: 64px; top: 28px; }
</style>
