<template>
  <div class="bg-white rounded-xl border border-gray-100 shadow-sm px-5 py-4 flex flex-col gap-1 min-w-0">
    <div class="flex items-center justify-between">
      <span class="text-xs font-medium text-gray-500 uppercase tracking-wide">{{ label }}</span>
      <span class="text-lg" :class="iconClass">{{ icon }}</span>
    </div>
    <div class="flex items-end gap-2 mt-1">
      <span class="text-2xl font-bold text-gray-800 leading-none">{{ value }}</span>
      <span v-if="unit" class="text-sm text-gray-400 mb-0.5">{{ unit }}</span>
    </div>
    <div v-if="sub" class="text-xs text-gray-400 mt-0.5">{{ sub }}</div>
    <div v-if="badge !== undefined" class="mt-1">
      <span
        class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
        :class="badgeClass"
      >{{ badge }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  label: string
  value: string | number
  unit?: string
  sub?: string
  icon?: string
  iconClass?: string
  badge?: string
  badgeClass?: string
}>()
</script>
