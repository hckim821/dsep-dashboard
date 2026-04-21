<template>
  <div class="divide-y divide-slate-100">
    <div v-for="(a, i) in activities" :key="i" class="flex items-center gap-3 py-2.5 text-[12.5px]">
      <div class="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
           :class="a.type === 'upload' ? 'bg-indigo-50 text-indigo-600' : 'bg-sky-50 text-sky-600'">
        <svg v-if="a.type === 'upload'" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 19V5M5 12l7-7 7 7" />
        </svg>
        <svg v-else width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 5v14M19 12l-7 7-7-7" />
        </svg>
      </div>
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-1.5 min-w-0 flex-wrap">
          <span class="font-medium text-slate-800">{{ a.name }}</span>
          <span class="text-slate-500">{{ a.type === 'upload' ? '업로드' : '전송' }}</span>
          <template v-if="a.type === 'download'">
            <span class="text-slate-800 font-medium">→ {{ a.recipientName }}</span>
          </template>
          <span class="text-slate-400">·</span>
          <span class="text-slate-700 truncate font-mono text-[11.5px]">{{ a.fileName }}</span>
        </div>
        <div class="text-[11px] text-slate-500 mt-0.5">
          {{ a.company }}
          <template v-if="a.type === 'download'"> → {{ a.recipientCompany }} · {{ a.purpose }}</template>
        </div>
      </div>
      <div class="text-right shrink-0">
        <div class="tabular-nums text-slate-700">{{ formatBytes(a.fileSize) }}</div>
        <div class="text-[11px] text-slate-400">{{ relativeTime(a.time) }}</div>
      </div>
    </div>
    <div v-if="!activities.length" class="py-8 text-center text-slate-400 text-[12.5px]">활동 내역 없음</div>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import { formatBytes } from '@/utils/format'

defineProps<{
  activities: {
    type: 'upload' | 'download'
    time: string
    name: string
    company: string
    fileName: string
    fileSize: number
    recipientName: string
    recipientCompany: string
    purpose: string
  }[]
}>()

function relativeTime(iso: string) {
  const diff = dayjs().diff(dayjs(iso), 'minute')
  if (diff < 1) return '방금'
  if (diff < 60) return `${diff}분 전`
  const h = Math.floor(diff / 60)
  if (h < 24) return `${h}시간 전`
  return `${Math.floor(h / 24)}일 전`
}
</script>
