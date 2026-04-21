<template>
  <div class="space-y-2">
    <div
      v-for="file in files"
      :key="file.name"
      class="flex items-center gap-3 p-2.5 rounded-lg hover:bg-gray-50 transition-colors"
    >
      <!-- Ext badge -->
      <div class="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 text-[10px] font-bold" :class="extClass(file.name)">
        {{ extLabel(file.name) }}
      </div>

      <!-- File name + bar -->
      <div class="flex-1 min-w-0">
        <p class="text-xs font-medium text-gray-800 truncate">{{ file.name }}</p>
        <div class="flex items-center gap-2 mt-1">
          <div class="h-1 bg-gray-100 rounded-full flex-1 overflow-hidden">
            <div
              class="h-full bg-blue-400 rounded-full"
              :style="{ width: `${(file.total / maxTotal) * 100}%` }"
            />
          </div>
          <span class="text-[10px] text-gray-400 flex-shrink-0">{{ file.total }}회</span>
        </div>
      </div>

      <!-- Up/Down split -->
      <div class="text-right flex-shrink-0">
        <div class="text-[10px] text-blue-500">↑ {{ file.uploads }}</div>
        <div class="text-[10px] text-emerald-500">↓ {{ file.downloads }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  files: { name: string; uploads: number; downloads: number; total: number }[]
}>()

const maxTotal = computed(() => Math.max(...props.files.map((f) => f.total), 1))

function extLabel(name: string): string {
  return (name.split('.').pop() ?? '?').toUpperCase().slice(0, 4)
}

const EXT_CLASS: Record<string, string> = {
  pdf: 'bg-red-50 text-red-600',
  xlsx: 'bg-green-50 text-green-700',
  docx: 'bg-blue-50 text-blue-700',
  pptx: 'bg-orange-50 text-orange-600',
  dwg: 'bg-purple-50 text-purple-600',
}

function extClass(name: string): string {
  const ext = name.split('.').pop()?.toLowerCase() ?? ''
  return EXT_CLASS[ext] ?? 'bg-gray-100 text-gray-500'
}
</script>
