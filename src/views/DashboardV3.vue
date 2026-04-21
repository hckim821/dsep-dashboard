<template>
  <div class="min-h-screen bg-[#F7F8FA]">
    <main class="max-w-[1440px] mx-auto px-6 py-5 space-y-5">

      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center text-white shadow-sm">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <path d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z" />
              </svg>
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h1 class="text-[15px] font-semibold text-slate-900 leading-tight">파일 활동 현황</h1>
                <span class="text-[10px] font-mono bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">v3</span>
              </div>
              <p class="text-[11.5px] text-slate-500 leading-tight">업로드·다운로드 분석 · DSEP 워크스페이스</p>
            </div>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <div class="flex items-center gap-1.5 text-[12px] text-slate-500">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            실시간
          </div>
          <span class="text-[12px] text-slate-500">{{ todayStr }}</span>
        </div>
      </div>

      <!-- Filter bar -->
      <div class="rounded-xl border border-slate-200 bg-white px-4 py-3">
        <FilterBar
          :range="range"
          :date-from="dateFrom"
          :date-to="dateTo"
          :company="company"
          :user="user"
          :companies="allCompanies"
          :users="allUsers"
          @update:range="(v) => setRange(v as any)"
          @update:date-from="dateFrom = $event"
          @update:date-to="dateTo = $event"
          @update:company="company = $event"
          @update:user="user = $event"
          @reset="resetFilters"
        />
      </div>

      <!-- KPI row -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <KpiCard
          label="전체 사용자"
          :value="kpis.totalUsers"
          :icon="IconUsers"
          accent="#4F46E5"
          :sub="`결재 ${kpis.approvedUsers}명`"
        />
        <KpiCard
          label="결재 완료"
          :value="kpis.approvedUsers"
          :unit="`/ ${kpis.totalUsers}`"
          :icon="IconCheck"
          accent="#10B981"
          :delta="kpis.approvalRate - 75"
          :delta-label="`${kpis.approvalRate.toFixed(1)}% 결재율`"
        />
        <KpiCard
          label="총 저장 용량"
          :value="bytesValue(kpis.totalBytes)"
          :unit="bytesUnit(kpis.totalBytes)"
          :icon="IconDb"
          accent="#6366F1"
        />
        <KpiCard
          label="평균 파일 크기"
          :value="bytesValue(kpis.avgFileSize)"
          :unit="bytesUnit(kpis.avgFileSize)"
          :icon="IconFile"
          accent="#8B5CF6"
        />
        <KpiCard
          label="오늘 업로드"
          :value="kpis.uploadsToday"
          :icon="IconUp"
          accent="#4F46E5"
          :delta="kpis.uploadsDeltaPct"
          delta-label="전주 7일 대비"
          :spark="kpis.uploadSpark"
          spark-color="#4F46E5"
        />
        <KpiCard
          label="오늘 다운로드"
          :value="kpis.downloadsToday"
          :icon="IconDown"
          accent="#0EA5E9"
          :delta="kpis.downloadsDeltaPct"
          delta-label="전주 7일 대비"
          :spark="kpis.downloadSpark"
          spark-color="#0EA5E9"
        />
        <KpiCard
          label="7일 업로드"
          :value="kpis.uploads7d"
          :icon="IconCal"
          accent="#4F46E5"
          :spark="kpis.uploadSpark.slice(-7)"
        />
        <KpiCard
          label="7일 다운로드"
          :value="kpis.downloads7d"
          :icon="IconCal"
          accent="#0EA5E9"
          :spark="kpis.downloadSpark.slice(-7)"
        />
      </div>

      <!-- Charts row 1: Daily + Donut -->
      <div class="grid grid-cols-3 gap-4">
        <SectionCard class="col-span-2" title="일일 업로드/다운로드 추이" :subtitle="`최근 ${range === 'all' ? '전체' : range} 기간`">
          <template #headerRight>
            <div class="flex items-center gap-4 text-[11.5px]">
              <span class="inline-flex items-center gap-1.5 text-slate-600">
                <span class="w-2.5 h-2.5 rounded-sm bg-indigo-600 inline-block" /> 업로드
              </span>
              <span class="inline-flex items-center gap-1.5 text-slate-600">
                <span class="w-2.5 h-2.5 rounded-sm bg-indigo-300 inline-block" /> 다운로드
              </span>
            </div>
          </template>
          <DailyUsageChart :data="dailyUsage" />
        </SectionCard>
        <SectionCard title="다운로드 목적" subtitle="목적별 비율">
          <DonutChart :data="purposeBreakdown" />
        </SectionCard>
      </div>

      <!-- Charts row 2: 3 horizontal bars -->
      <div class="grid grid-cols-3 gap-4">
        <SectionCard title="상위 업로더 TOP 10" subtitle="업로드 건수">
          <HBarChart :data="topUploaders" accent="#4F46E5" />
        </SectionCard>
        <SectionCard title="회사별 수신 파일 TOP 10" subtitle="다운로드 수신 건수">
          <HBarChart :data="companyReceived" accent="#10B981" />
        </SectionCard>
        <SectionCard title="회사별 업로드 TOP 10" subtitle="송신 업로드 건수">
          <HBarChart :data="companyUploaded" accent="#0EA5E9" />
        </SectionCard>
      </div>

      <!-- Recent activity -->
      <SectionCard title="최근 활동" subtitle="최신 업로드·다운로드 이벤트">
        <RecentActivity :activities="recentActivity" />
      </SectionCard>

      <!-- History tables (tabbed) -->
      <SectionCard>
        <!-- Tab header -->
        <template #headerRight>
          <div class="flex items-center gap-1 -mr-1">
            <span class="text-[11.5px] text-slate-400 tabular-nums">
              {{ activeTab === 'uploads' ? filteredUploads.length : filteredDownloads.length }}건
            </span>
          </div>
        </template>
        <div class="flex items-center gap-1 border-b border-slate-200 -mx-5 -mt-5 px-5 pt-2 mb-5">
          <button
            v-for="tab in tabs" :key="tab.key"
            @click="activeTab = tab.key as 'uploads' | 'downloads'"
            class="relative px-4 py-3 text-[13px] font-medium transition-colors"
            :class="activeTab === tab.key ? 'text-slate-900' : 'text-slate-500 hover:text-slate-800'"
          >
            <span class="inline-flex items-center gap-2">
              {{ tab.label }}
              <span class="text-[11px] tabular-nums px-1.5 py-0.5 rounded"
                    :class="activeTab === tab.key ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-500'">
                {{ (tab.key === 'uploads' ? filteredUploads.length : filteredDownloads.length).toLocaleString() }}
              </span>
            </span>
            <span v-if="activeTab === tab.key" class="absolute left-0 right-0 bottom-0 h-0.5 bg-indigo-600" />
          </button>
        </div>

        <HistoryTable
          v-if="activeTab === 'uploads'"
          :rows="filteredUploads"
          :columns="uploadColumns"
        />
        <HistoryTable
          v-else
          :rows="filteredDownloads"
          :columns="downloadColumns"
        />
      </SectionCard>

      <footer class="text-center text-[11.5px] text-slate-400 py-4">
        DSEP 파일 활동 대시보드 v3 · Vue 3 + TypeScript + Tailwind
      </footer>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, defineComponent, h } from 'vue'
import dayjs from 'dayjs'
import { useDashboardV3 } from '@/composables/useDashboardV3'
import { formatBytes } from '@/utils/format'
import FilterBar from '@/components/v3/FilterBar.vue'
import KpiCard from '@/components/v3/KpiCard.vue'
import SectionCard from '@/components/v3/SectionCard.vue'
import DailyUsageChart from '@/components/v3/DailyUsageChart.vue'
import DonutChart from '@/components/v3/DonutChart.vue'
import HBarChart from '@/components/v3/HBarChart.vue'
import RecentActivity from '@/components/v3/RecentActivity.vue'
import HistoryTable from '@/components/v3/HistoryTable.vue'

const todayStr = dayjs().format('YYYY년 MM월 DD일')
const activeTab = ref<'uploads' | 'downloads'>('uploads')

const tabs = [
  { key: 'uploads', label: '업로드 히스토리' },
  { key: 'downloads', label: '다운로드 히스토리' },
]

const {
  range, company, user, dateFrom, dateTo,
  allCompanies, allUsers,
  filteredUploads, filteredDownloads,
  kpis, dailyUsage,
  topUploaders, companyReceived, companyUploaded,
  purposeBreakdown, recentActivity,
  setRange, resetFilters,
} = useDashboardV3()

function bytesValue(b: number) {
  return formatBytes(b).split(' ')[0]
}
function bytesUnit(b: number) {
  return formatBytes(b).split(' ')[1] ?? ''
}

// SVG icon components
function svgIcon(pathD: string) {
  return defineComponent({ render: () => h('svg', { width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [h('path', { d: pathD })]) })
}

const IconUsers = defineComponent({ render: () => h('svg', { width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [h('path', { d: 'M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2M22 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75M13 7a4 4 0 11-8 0 4 4 0 018 0' })]) })
const IconCheck = svgIcon('M20 6L9 17l-5-5')
const IconDb = defineComponent({ render: () => h('svg', { width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [h('ellipse', { cx: 12, cy: 5, rx: 9, ry: 3 }), h('path', { d: 'M3 5v14a9 3 0 0018 0V5M3 12a9 3 0 0018 0' })]) })
const IconFile = defineComponent({ render: () => h('svg', { width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [h('path', { d: 'M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z' }), h('path', { d: 'M14 2v6h6' })]) })
const IconUp = svgIcon('M12 19V5M5 12l7-7 7 7')
const IconDown = svgIcon('M12 5v14M19 12l-7 7-7-7')
const IconCal = defineComponent({ render: () => h('svg', { width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, [h('rect', { x: 3, y: 4, width: 18, height: 18, rx: 2 }), h('path', { d: 'M16 2v4M8 2v4M3 10h18' })]) })

const uploadColumns = [
  { key: 'uploadedAt', label: '업로드 시각', width: 145, mono: true },
  { key: 'fileName', label: '파일명', slot: 'fileName' },
  { key: 'fileSizeBytes', label: '크기', width: 85, align: 'right', slot: 'size' },
  { key: 'uploaderName', label: '업로더', width: 100 },
  { key: 'uploaderCompany', label: '회사', width: 130 },
]

const downloadColumns = [
  { key: 'downloadedAt', label: '다운로드 시각', width: 145, mono: true },
  { key: 'fileName', label: '파일명', slot: 'fileName' },
  { key: 'fileSizeBytes', label: '크기', width: 80, align: 'right', slot: 'size' },
  { key: 'uploaderName', label: '업로더', width: 95 },
  { key: 'uploaderCompany', label: '송신', width: 120 },
  { key: 'recipientName', label: '수신자', width: 95 },
  { key: 'recipientCompany', label: '수신', width: 120 },
  { key: 'purpose', label: '목적', width: 100, slot: 'purpose' },
]
</script>
