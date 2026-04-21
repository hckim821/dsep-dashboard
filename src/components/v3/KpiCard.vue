<template>
  <div class="rounded-xl border border-slate-200 bg-white p-4 hover:border-slate-300 transition-colors">
    <div class="flex items-start justify-between mb-3">
      <div class="flex items-center gap-2">
        <div v-if="icon" class="w-7 h-7 rounded-lg flex items-center justify-center" :style="{ background: accent + '18', color: accent }">
          <component :is="icon" class="w-3.5 h-3.5" />
        </div>
        <span class="text-[11px] font-medium text-slate-500 uppercase tracking-wide">{{ label }}</span>
      </div>
      <Sparkline v-if="spark?.length" :data="spark" :color="sparkColor || accent" :width="56" :height="20" />
    </div>
    <div class="flex items-baseline gap-1.5">
      <span class="text-[26px] font-semibold text-slate-900 tabular-nums leading-none tracking-tight">{{ value }}</span>
      <span v-if="unit" class="text-[13px] text-slate-500 font-medium">{{ unit }}</span>
    </div>
    <div v-if="delta != null" class="mt-2 flex items-center gap-1.5">
      <span class="inline-flex items-center gap-0.5 text-[11.5px] font-semibold tabular-nums" :class="delta >= 0 ? 'text-emerald-600' : 'text-rose-600'">
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
          <path v-if="delta >= 0" d="M7 14l5-5 5 5" />
          <path v-else d="M7 10l5 5 5-5" />
        </svg>
        {{ Math.abs(delta).toFixed(1) }}%
      </span>
      <span class="text-[11px] text-slate-400">{{ deltaLabel || '전주 대비' }}</span>
    </div>
    <div v-else-if="sub" class="mt-1.5 text-[11.5px] text-slate-400">{{ sub }}</div>
  </div>
</template>

<script setup lang="ts">
import { type Component } from 'vue'
import Sparkline from './Sparkline.vue'

defineProps<{
  label: string
  value: string | number
  unit?: string
  icon?: Component
  accent?: string
  spark?: number[]
  sparkColor?: string
  delta?: number | null
  deltaLabel?: string
  sub?: string
}>()
</script>
