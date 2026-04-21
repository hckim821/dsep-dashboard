<template>
  <div class="space-y-3">
    <div v-for="item in breakdown" :key="item.purpose" class="flex items-center gap-3">
      <span class="text-xs text-gray-600 w-20 flex-shrink-0">{{ item.purpose }}</span>
      <div class="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          class="h-full rounded-full transition-all duration-500"
          :class="barColor(item.purpose)"
          :style="{ width: `${item.pct}%` }"
        />
      </div>
      <div class="flex items-center gap-1.5 flex-shrink-0 w-20 justify-end">
        <span class="text-xs font-semibold text-gray-800">{{ item.pct }}%</span>
        <span class="text-[10px] text-gray-400">{{ item.count }}건</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  breakdown: { purpose: string; count: number; pct: number }[]
}>()

const COLORS: Record<string, string> = {
  '업무 공유': 'bg-blue-400',
  '외부 전달': 'bg-purple-400',
  '검토': 'bg-amber-400',
  '계약': 'bg-red-400',
  '백업': 'bg-gray-400',
  '기타': 'bg-gray-300',
}

function barColor(purpose: string): string {
  return COLORS[purpose] ?? 'bg-gray-300'
}
</script>
