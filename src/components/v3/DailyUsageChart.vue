<template>
  <div class="w-full">
    <svg :viewBox="`0 0 ${W} ${H}`" class="w-full h-auto" style="font-family:'Inter',sans-serif">
      <!-- Y grid lines -->
      <g v-for="i in (yTicks + 1)" :key="i">
        <line :x1="padL" :x2="W - padR" :y1="padT + (innerH / yTicks) * (i-1)" :y2="padT + (innerH / yTicks) * (i-1)" stroke="#EEF0F4" stroke-width="1" />
        <text :x="padL - 6" :y="padT + (innerH / yTicks) * (i-1) + 3" font-size="10" fill="#9AA0A6" text-anchor="end">
          {{ Math.round(yMax - (yMax / yTicks) * (i-1)) }}
        </text>
      </g>
      <!-- Bars -->
      <g v-for="(d, i) in data" :key="i">
        <rect
          :x="padL + groupW * i + groupW / 2 - barW - 1"
          :y="padT + innerH - (d.uploads / yMax) * innerH"
          :width="barW"
          :height="(d.uploads / yMax) * innerH"
          rx="2"
          fill="#4F46E5"
        />
        <rect
          :x="padL + groupW * i + groupW / 2 + 1"
          :y="padT + innerH - (d.downloads / yMax) * innerH"
          :width="barW"
          :height="(d.downloads / yMax) * innerH"
          rx="2"
          fill="#A5B4FC"
        />
        <text
          v-if="showXLabel(i)"
          :x="padL + groupW * i + groupW / 2"
          :y="H - 8"
          font-size="10"
          fill="#6B7280"
          text-anchor="middle"
        >{{ d.date }}</text>
      </g>
    </svg>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  data: { date: string; uploads: number; downloads: number }[]
}>()

const W = 720, H = 220
const padL = 34, padR = 10, padT = 12, padB = 26
const innerW = computed(() => W - padL - padR)
const innerH = H - padT - padB
const yTicks = 4

const yMax = computed(() => {
  const max = Math.max(1, ...props.data.flatMap(d => [d.uploads, d.downloads]))
  return Math.ceil(max / 5) * 5
})

const groupW = computed(() => innerW.value / (props.data.length || 1))
const barW = computed(() => Math.max(3, (groupW.value - 4) / 2))

function showXLabel(i: number) {
  const n = props.data.length
  if (n <= 14) return true
  return i % Math.ceil(n / 10) === 0 || i === n - 1
}
</script>
