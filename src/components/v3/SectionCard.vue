<template>
  <div class="rounded-xl border border-slate-200 bg-white" :class="cardClass">
    <div v-if="title || $slots.headerRight" class="flex items-start justify-between px-5 pt-4 pb-3 border-b border-slate-100">
      <div>
        <h3 v-if="title" class="text-[14px] font-semibold text-slate-900">{{ title }}</h3>
        <p v-if="subtitle" class="text-[12px] text-slate-500 mt-0.5">{{ subtitle }}</p>
      </div>
      <div v-if="$slots.headerRight">
        <slot name="headerRight" />
      </div>
    </div>
    <div class="p-5">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  title?: string
  subtitle?: string
  cardClass?: string
}>()
</script>
