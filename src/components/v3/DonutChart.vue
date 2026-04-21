<template>
  <div class="flex items-center gap-5">
    <div class="relative shrink-0" :style="{ width: size + 'px', height: size + 'px' }">
      <svg :width="size" :height="size">
        <path
          v-for="(arc, i) in arcs" :key="i"
          :d="arc.path"
          :fill="arc.color"
          :opacity="hovered === null || hovered === i ? 1 : 0.3"
          style="transition:opacity .15s;cursor:pointer"
          @mouseenter="hovered = i"
          @mouseleave="hovered = null"
        />
        <circle :cx="cx" :cy="cy" :r="innerR" fill="white" />
      </svg>
      <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <template v-if="hovered !== null">
          <div class="text-[10px] text-slate-500 uppercase tracking-wide text-center px-1 leading-tight">{{ arcs[hovered].label }}</div>
          <div class="text-[17px] font-semibold tabular-nums">{{ arcs[hovered].pct.toFixed(1) }}%</div>
        </template>
        <template v-else>
          <div class="text-[10px] text-slate-500 uppercase tracking-wide">합계</div>
          <div class="text-[17px] font-semibold tabular-nums">{{ total }}</div>
        </template>
      </div>
    </div>
    <div class="flex-1 space-y-1.5 min-w-0">
      <div
        v-for="(arc, i) in arcs" :key="i"
        class="flex items-center justify-between text-[12px] cursor-pointer"
        @mouseenter="hovered = i"
        @mouseleave="hovered = null"
      >
        <div class="flex items-center gap-2 min-w-0">
          <span class="w-2 h-2 rounded-sm shrink-0" :style="{ background: arc.color }" />
          <span class="text-slate-700 truncate">{{ arc.label }}</span>
        </div>
        <span class="tabular-nums text-slate-500 shrink-0 ml-2">{{ arc.pct.toFixed(1) }}%</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

const props = withDefaults(defineProps<{
  data: { label: string; value: number }[]
  size?: number
}>(), { size: 160 })

const hovered = ref<number | null>(null)
const cx = computed(() => props.size / 2)
const cy = computed(() => props.size / 2)
const r = computed(() => props.size / 2 - 6)
const innerR = computed(() => r.value * 0.58)

const COLORS = ['#4F46E5','#6366F1','#818CF8','#A5B4FC','#C7D2FE','#DDD6FE','#E0E7FF','#EEF2FF']

const total = computed(() => props.data.reduce((s, d) => s + d.value, 0))

const arcs = computed(() => {
  const tot = total.value || 1
  let acc = 0
  return props.data.map((d, i) => {
    const start = (acc / tot) * 2 * Math.PI - Math.PI / 2
    acc += d.value
    const end = (acc / tot) * 2 * Math.PI - Math.PI / 2
    const large = end - start > Math.PI ? 1 : 0
    const x1 = cx.value + r.value * Math.cos(start)
    const y1 = cy.value + r.value * Math.sin(start)
    const x2 = cx.value + r.value * Math.cos(end)
    const y2 = cy.value + r.value * Math.sin(end)
    return {
      path: `M ${cx.value} ${cy.value} L ${x1} ${y1} A ${r.value} ${r.value} 0 ${large} 1 ${x2} ${y2} Z`,
      color: COLORS[i % COLORS.length],
      label: d.label,
      pct: (d.value / tot) * 100,
    }
  })
})
</script>
