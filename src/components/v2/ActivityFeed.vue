<template>
  <div class="overflow-y-auto" style="max-height: 480px">
    <div
      v-for="(item, i) in feed"
      :key="item.id"
      class="flex items-start gap-3 py-2.5"
      :class="i < feed.length - 1 ? 'border-b border-gray-50' : ''"
    >
      <!-- Icon -->
      <div
        class="mt-0.5 w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs"
        :class="item.type === 'upload' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'"
      >
        {{ item.type === 'upload' ? '↑' : '↓' }}
      </div>

      <!-- Content -->
      <div class="flex-1 min-w-0">
        <div class="flex items-center justify-between gap-2">
          <p class="text-xs font-medium text-gray-800 truncate">{{ item.fileName }}</p>
          <span class="text-[10px] text-gray-400 flex-shrink-0">{{ relativeTime(item.at) }}</span>
        </div>
        <div class="flex items-center gap-1 mt-0.5 flex-wrap">
          <span class="text-[10px] text-gray-500 font-medium">{{ item.actor }}</span>
          <span class="text-[10px] text-gray-300">·</span>
          <span class="text-[10px] text-gray-400">{{ item.company }}</span>
          <template v-if="item.type === 'download' && item.target">
            <span class="text-[10px] text-gray-300">→</span>
            <span class="text-[10px] text-gray-500 font-medium">{{ item.target }}</span>
            <span class="text-[10px] text-gray-300">·</span>
            <span class="text-[10px] text-gray-400">{{ item.targetCompany }}</span>
          </template>
        </div>
        <div v-if="item.type === 'download' && item.purpose" class="mt-0.5">
          <span
            class="inline-block text-[9px] px-1.5 py-0.5 rounded-full font-medium"
            :class="purposeBadge(item.purpose)"
          >{{ item.purpose }}</span>
        </div>
      </div>

      <!-- Size -->
      <span class="text-[10px] text-gray-400 flex-shrink-0 mt-0.5">{{ formatBytes(item.fileSizeBytes) }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import relativeTimePlugin from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/ko'
import { formatBytes } from '@/utils/format'

dayjs.extend(relativeTimePlugin)
dayjs.locale('ko')

defineProps<{
  feed: {
    id: string
    type: 'upload' | 'download'
    at: string
    fileName: string
    fileSizeBytes: number
    actor: string
    company: string
    target?: string
    targetCompany?: string
    purpose?: string
  }[]
}>()

function relativeTime(iso: string): string {
  return dayjs(iso).fromNow()
}

const PURPOSE_BADGE: Record<string, string> = {
  '업무 공유': 'bg-blue-50 text-blue-600',
  '외부 전달': 'bg-purple-50 text-purple-600',
  '백업': 'bg-gray-100 text-gray-500',
  '검토': 'bg-amber-50 text-amber-600',
  '계약': 'bg-red-50 text-red-600',
  '기타': 'bg-gray-50 text-gray-400',
}

function purposeBadge(purpose: string): string {
  return PURPOSE_BADGE[purpose] ?? 'bg-gray-50 text-gray-400'
}
</script>
