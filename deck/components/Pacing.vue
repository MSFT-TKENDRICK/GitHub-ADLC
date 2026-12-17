<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useNav } from '@slidev/client'

// Presenter pacing overlay. Hidden by default; Alt+T shows/hides, Alt+R restarts the clock.
// Planned time per slide comes from `time` (minutes) in each slide's frontmatter; `cut: true` marks optional slides.
const nav = useNav()
const visible = ref(false)
const startedAt = ref<number | null>(null)
const now = ref(Date.now())
let timer: number | undefined

const budgets = computed(() => nav.slides.value.map((s: any) => Number(s.meta?.slide?.frontmatter?.time ?? 0)))
const cuts = computed(() => nav.slides.value.map((s: any) => Boolean(s.meta?.slide?.frontmatter?.cut)))
const idx = computed(() => nav.currentPage.value - 1)
// Optional slides only count toward the plan once they have been shown, so skipping one does not leave the clock looking behind or ahead.
const visited = ref<Set<number>>(new Set())
watch(idx, (i) => { visited.value = new Set(visited.value).add(i) }, { immediate: true })
const counted = (k: number) => !cuts.value[k] || visited.value.has(k)
const plannedAtStart = computed(() => budgets.value.slice(0, idx.value).reduce((a: number, b: number, k: number) => a + (counted(k) ? b : 0), 0))
const elapsed = computed(() => (startedAt.value ? Math.max(0, Math.floor((now.value - startedAt.value) / 1000)) : 0))
const drift = computed(() => elapsed.value - Math.round(plannedAtStart.value * 60))
const fmt = (sec: number) => `${sec < 0 ? '-' : ''}${Math.floor(Math.abs(sec) / 60)}:${String(Math.abs(sec) % 60).padStart(2, '0')}`
const state = computed(() => (!startedAt.value ? 'idle' : drift.value > 120 ? 'late' : drift.value > 30 ? 'slip' : 'ok'))
const nextCut = computed(() => {
  const i = cuts.value.findIndex((c: boolean, k: number) => c && k > idx.value)
  return i >= 0 ? i + 1 : null
})

function onKey(e: KeyboardEvent) {
  if (!e.altKey) return
  if (e.key.toLowerCase() === 't') { visible.value = !visible.value; if (visible.value && !startedAt.value) startedAt.value = Date.now(); e.preventDefault() }
  if (e.key.toLowerCase() === 'r') { startedAt.value = Date.now(); e.preventDefault() }
}
onMounted(() => { window.addEventListener('keydown', onKey); timer = window.setInterval(() => (now.value = Date.now()), 1000) })
onBeforeUnmount(() => { window.removeEventListener('keydown', onKey); if (timer) window.clearInterval(timer) })
</script>

<template>
  <div v-if="visible" class="pace" :class="state" role="status" aria-live="off">
    <span class="k">Elapsed</span><b class="num">{{ fmt(elapsed) }}</b>
    <span class="k">Plan</span><b class="num">{{ fmt(Math.round(plannedAtStart * 60)) }}</b>
    <span class="k">{{ drift > 0 ? 'Behind' : 'Ahead' }}</span><b class="num">{{ fmt(Math.abs(drift)) }}</b>
    <span v-if="state === 'late' && nextCut" class="cut">Cut slide {{ nextCut }}</span>
    <span class="hint">Alt+T hide · Alt+R restart</span>
  </div>
</template>

<style scoped>
.pace { --dot: var(--green-signal); position: fixed; left: 50%; bottom: 6px; transform: translateX(-50%); z-index: 50; display: flex; gap: 8px; align-items: baseline; padding: 5px 12px; background: #101411; border: 1px solid var(--border); font-family: var(--font-sans); font-size: 12px; color: var(--paper); white-space: nowrap; }
.pace::before { content: ''; width: 10px; height: 10px; border-radius: 50%; background: var(--dot); align-self: center; }
.pace.slip { --dot: var(--orange); }
.pace.late { --dot: var(--danger); }
.pace.idle { --dot: var(--gray); }
.k { color: var(--steel); }
.num { font-family: var(--font-mono); font-variant-numeric: tabular-nums; font-size: 14px; }
.cut { color: var(--danger); font-weight: 700; }
.hint { color: var(--gray); font-size: 10px; }
</style>
