<template>
  <div class="flex items-center gap-3 flex-wrap">
    <!-- Range preset buttons -->
    <div class="flex items-center rounded-lg border border-slate-200 bg-white p-0.5 text-[12.5px]">
      <button
        v-for="r in ranges" :key="r.key"
        @click="emit('update:range', r.key)"
        class="px-3 py-1.5 rounded-md transition-colors"
        :class="range === r.key ? 'bg-slate-900 text-white font-medium' : 'text-slate-600 hover:text-slate-900'"
      >{{ r.label }}</button>
    </div>

    <!-- Date range picker — visible only when range !== 'all' -->
    <Transition name="fade-slide">
      <div v-if="range !== 'all'" class="flex items-center gap-1.5 text-[12.5px]">
        <svg class="text-slate-400 shrink-0" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
        <input
          type="date"
          :value="dateFrom"
          :max="dateTo || undefined"
          @change="emit('update:dateFrom', ($event.target as HTMLInputElement).value)"
          class="tabular-nums rounded-md border border-slate-200 bg-white px-2 py-1 text-[12px] text-slate-700 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50 cursor-pointer"
        />
        <span class="text-slate-400">→</span>
        <input
          type="date"
          :value="dateTo"
          :min="dateFrom || undefined"
          @change="emit('update:dateTo', ($event.target as HTMLInputElement).value)"
          class="tabular-nums rounded-md border border-slate-200 bg-white px-2 py-1 text-[12px] text-slate-700 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50 cursor-pointer"
        />
      </div>
    </Transition>

    <div class="h-6 w-px bg-slate-200" />

    <!-- Company filter -->
    <div class="relative">
      <select
        :value="company"
        @change="emit('update:company', ($event.target as HTMLSelectElement).value)"
        class="appearance-none pl-3 pr-7 py-1.5 rounded-lg border border-slate-200 bg-white text-[12.5px] text-slate-700 hover:border-slate-300 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50 cursor-pointer"
      >
        <option value="all">전체 회사</option>
        <option v-for="c in companies" :key="c" :value="c">{{ c }}</option>
      </select>
      <svg class="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <path d="M6 9l6 6 6-6" />
      </svg>
    </div>

    <!-- User filter -->
    <div class="relative">
      <select
        :value="user"
        @change="emit('update:user', ($event.target as HTMLSelectElement).value)"
        class="appearance-none pl-3 pr-7 py-1.5 rounded-lg border border-slate-200 bg-white text-[12.5px] text-slate-700 hover:border-slate-300 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50 cursor-pointer"
      >
        <option value="all">전체 사용자</option>
        <option v-for="u in users" :key="u" :value="u">{{ u }}</option>
      </select>
      <svg class="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <path d="M6 9l6 6 6-6" />
      </svg>
    </div>

    <button @click="emit('reset')" class="text-[12.5px] text-slate-500 hover:text-slate-900 px-2 py-1.5">초기화</button>

    <div class="ml-auto flex items-center gap-2">
      <button class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-[12.5px] text-slate-700 hover:border-slate-300">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
        </svg>
        CSV 내보내기
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  range: string
  dateFrom: string
  dateTo: string
  company: string
  user: string
  companies: string[]
  users: string[]
}>()

const emit = defineEmits<{
  'update:range': [v: string]
  'update:dateFrom': [v: string]
  'update:dateTo': [v: string]
  'update:company': [v: string]
  'update:user': [v: string]
  'reset': []
}>()

const ranges = [
  { key: '7d', label: '7일' },
  { key: '14d', label: '14일' },
  { key: '30d', label: '30일' },
  { key: 'all', label: '전체' },
]
</script>

<style scoped>
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}
.fade-slide-enter-from,
.fade-slide-leave-to {
  opacity: 0;
  transform: translateX(-6px);
}
</style>
