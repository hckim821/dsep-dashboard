<template>
  <div class="space-y-2">
    <div v-for="(d, i) in data" :key="i">
      <div class="flex items-center justify-between text-[12px] mb-1">
        <div class="flex items-center gap-2 min-w-0">
          <span class="tabular-nums text-slate-400 w-4 text-right shrink-0">{{ i + 1 }}</span>
          <span class="font-medium text-slate-700 truncate">{{ d.label }}</span>
          <span v-if="d.sub" class="text-slate-400 truncate hidden sm:inline">· {{ d.sub }}</span>
        </div>
        <span class="tabular-nums text-slate-600 font-medium shrink-0 ml-2">{{ d.value }}</span>
      </div>
      <div class="h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div
          class="h-full rounded-full transition-all duration-300"
          :style="{ width: `${(d.value / maxVal) * 100}%`, background: accent }"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  data: { label: string; sub?: string; value: number }[]
  accent?: string
}>(), { accent: '#4F46E5' })

const maxVal = computed(() => Math.max(1, ...props.data.map(d => d.value)))
</script>
