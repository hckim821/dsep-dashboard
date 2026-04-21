<template>
  <div>
    <!-- Week labels -->
    <div class="flex gap-1.5 mb-1 pl-0">
      <div
        v-for="item in heatmapData"
        :key="item.date"
        class="relative group flex flex-col items-center"
        style="width: 28px; flex-shrink: 0"
      >
        <!-- Date label (every 5th) -->
        <span
          v-if="item.label.endsWith('1') || item.label.endsWith('6')"
          class="text-[9px] text-gray-400 absolute -top-4 whitespace-nowrap"
        >{{ item.label }}</span>

        <!-- Cell -->
        <div
          class="w-7 h-7 rounded cursor-pointer transition-all duration-150 hover:scale-110 hover:ring-2 hover:ring-offset-1 hover:ring-blue-400"
          :style="{ backgroundColor: cellColor(item.total) }"
          :title="`${item.date}\n업로드 ${item.uploads}건 · 다운로드 ${item.downloads}건`"
        />

        <!-- Tooltip popup -->
        <div
          class="absolute bottom-8 z-10 hidden group-hover:flex flex-col bg-gray-900 text-white text-[10px] rounded-lg px-3 py-2 shadow-xl whitespace-nowrap pointer-events-none"
        >
          <span class="font-semibold mb-1">{{ item.date }}</span>
          <span class="text-blue-300">⬆ 업로드 {{ item.uploads }}건</span>
          <span class="text-green-300">⬇ 다운로드 {{ item.downloads }}건</span>
        </div>
      </div>
    </div>

    <!-- Legend -->
    <div class="flex items-center gap-1.5 mt-3 justify-end">
      <span class="text-[10px] text-gray-400">적음</span>
      <div v-for="n in 6" :key="n" class="w-4 h-4 rounded-sm" :style="{ backgroundColor: legendColor(n) }" />
      <span class="text-[10px] text-gray-400">많음</span>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  heatmapData: { date: string; label: string; uploads: number; downloads: number; total: number }[]
  heatmapMax: number
}>()

function cellColor(total: number): string {
  if (total === 0) return '#f1f5f9'
  const ratio = total / props.heatmapMax
  if (ratio < 0.2) return '#bfdbfe'
  if (ratio < 0.4) return '#93c5fd'
  if (ratio < 0.6) return '#60a5fa'
  if (ratio < 0.8) return '#3b82f6'
  return '#1d4ed8'
}

function legendColor(n: number): string {
  const colors = ['#f1f5f9', '#bfdbfe', '#93c5fd', '#60a5fa', '#3b82f6', '#1d4ed8']
  return colors[n - 1]
}
</script>
