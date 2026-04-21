<template>
  <div class="space-y-3">
    <div
      v-for="(company, i) in ranking"
      :key="company.company"
      class="flex items-center gap-3"
    >
      <!-- Rank badge -->
      <div
        class="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0"
        :class="rankClass(i)"
      >{{ i + 1 }}</div>

      <!-- Company info -->
      <div class="flex-1 min-w-0">
        <div class="flex items-center justify-between mb-1">
          <span class="text-xs font-semibold text-gray-800 truncate">{{ company.company }}</span>
          <span class="text-[10px] text-gray-400 flex-shrink-0 ml-2">
            ↑{{ company.uploads }} · ↓{{ company.receives }}
          </span>
        </div>
        <!-- Progress bar -->
        <div class="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            class="h-full rounded-full transition-all duration-500"
            :class="barClass(i)"
            :style="{ width: `${(company.score / maxScore) * 100}%` }"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  ranking: { company: string; uploads: number; receives: number; users: number; score: number }[]
}>()

const maxScore = computed(() => Math.max(...props.ranking.map((r) => r.score), 1))

function rankClass(i: number): string {
  if (i === 0) return 'bg-yellow-400 text-white'
  if (i === 1) return 'bg-gray-300 text-gray-700'
  if (i === 2) return 'bg-amber-600 text-white'
  return 'bg-gray-100 text-gray-500'
}

function barClass(i: number): string {
  const classes = [
    'bg-gradient-to-r from-blue-500 to-blue-400',
    'bg-gradient-to-r from-indigo-500 to-indigo-400',
    'bg-gradient-to-r from-violet-500 to-violet-400',
    'bg-gradient-to-r from-slate-400 to-slate-300',
    'bg-gradient-to-r from-slate-400 to-slate-300',
    'bg-gradient-to-r from-slate-400 to-slate-300',
    'bg-gradient-to-r from-slate-400 to-slate-300',
    'bg-gradient-to-r from-slate-400 to-slate-300',
  ]
  return classes[i] ?? 'bg-gray-200'
}
</script>
