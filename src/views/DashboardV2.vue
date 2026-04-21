<template>
  <div class="min-h-screen bg-[#f8fafc]">

    <!-- Hero Header -->
    <div class="bg-slate-900 text-white px-8 py-8">
      <div class="max-w-7xl mx-auto">
        <div class="flex items-start justify-between mb-6">
          <div>
            <p class="text-slate-400 text-xs font-medium uppercase tracking-widest mb-1">파일 전송 인사이트 · v2</p>
            <h1 class="text-2xl font-bold text-white leading-tight">이번 달, 데이터는 어떻게 흐르고 있나?</h1>
            <p class="text-slate-400 text-sm mt-1">{{ todayStr }} 기준 · 최근 30일 집계</p>
          </div>
          <div class="flex items-center gap-2 mt-1">
            <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span class="text-slate-400 text-xs">샘플 데이터</span>
          </div>
        </div>

        <!-- Hero KPIs -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div
            v-for="kpi in heroKpis"
            :key="kpi.label"
            class="bg-white/5 rounded-xl px-5 py-4 border border-white/10 hover:bg-white/10 transition-colors"
          >
            <p class="text-slate-400 text-[10px] font-medium uppercase tracking-wider mb-2">{{ kpi.label }}</p>
            <p class="text-3xl font-bold text-white leading-none">{{ kpi.value }}</p>
            <p v-if="kpi.sub" class="text-slate-400 text-xs mt-1.5">{{ kpi.sub }}</p>
            <p v-if="kpi.trend !== undefined" class="text-xs mt-1.5 font-medium" :class="kpi.trend >= 0 ? 'text-emerald-400' : 'text-red-400'">
              {{ kpi.trend >= 0 ? '▲' : '▼' }} {{ Math.abs(kpi.trend) }}% 지난주 대비
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Body -->
    <div class="max-w-7xl mx-auto px-6 py-6 space-y-5">

      <!-- Activity Heatmap -->
      <div class="bg-white rounded-2xl border border-gray-100 shadow-sm px-6 py-5">
        <div class="flex items-center justify-between mb-6">
          <div>
            <h2 class="text-sm font-bold text-gray-800">활동 히트맵</h2>
            <p class="text-xs text-gray-400 mt-0.5">최근 30일 업로드 + 다운로드 건수</p>
          </div>
          <div class="flex items-center gap-4 text-[11px] text-gray-400">
            <span>
              이번 주 업로드
              <strong class="text-blue-600 ml-1">{{ summary.thisWeekUploads }}건</strong>
            </span>
            <span>
              이번 주 다운로드
              <strong class="text-emerald-600 ml-1">{{ summary.thisWeekDownloads }}건</strong>
            </span>
          </div>
        </div>
        <div class="pt-5 overflow-x-auto">
          <ActivityHeatmap :heatmap-data="heatmapData" :heatmap-max="heatmapMax" />
        </div>
      </div>

      <!-- Middle Row: Feed + Company Ranking -->
      <div class="grid grid-cols-3 gap-5">

        <!-- Activity Feed -->
        <div class="col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm px-6 py-5">
          <div class="flex items-center justify-between mb-4">
            <div>
              <h2 class="text-sm font-bold text-gray-800">최근 활동</h2>
              <p class="text-xs text-gray-400 mt-0.5">업로드·다운로드 통합 타임라인</p>
            </div>
            <div class="flex items-center gap-3 text-[11px]">
              <span class="flex items-center gap-1 text-blue-500"><span class="w-3 h-3 rounded-full bg-blue-100 flex items-center justify-center text-[8px]">↑</span>업로드</span>
              <span class="flex items-center gap-1 text-emerald-500"><span class="w-3 h-3 rounded-full bg-emerald-100 flex items-center justify-center text-[8px]">↓</span>다운로드</span>
            </div>
          </div>
          <ActivityFeed :feed="activityFeed" />
        </div>

        <!-- Company Ranking -->
        <div class="bg-white rounded-2xl border border-gray-100 shadow-sm px-6 py-5">
          <div class="mb-4">
            <h2 class="text-sm font-bold text-gray-800">회사 활동 랭킹</h2>
            <p class="text-xs text-gray-400 mt-0.5">업로드×2 + 수신 가중 점수</p>
          </div>
          <CompanyRanking :ranking="companyRanking" />
        </div>
      </div>

      <!-- Bottom Row: Top Files + Purpose + File Types -->
      <div class="grid grid-cols-3 gap-5">

        <!-- Top Files -->
        <div class="col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm px-6 py-5">
          <div class="mb-4">
            <h2 class="text-sm font-bold text-gray-800">자주 전송된 파일</h2>
            <p class="text-xs text-gray-400 mt-0.5">업로드 + 다운로드 합산 TOP 10</p>
          </div>
          <TopFilesPanel :files="topFiles" />
        </div>

        <!-- Purpose + File Types -->
        <div class="space-y-5">
          <div class="bg-white rounded-2xl border border-gray-100 shadow-sm px-6 py-5">
            <div class="mb-4">
              <h2 class="text-sm font-bold text-gray-800">전송 목적 분포</h2>
              <p class="text-xs text-gray-400 mt-0.5">다운로드 {{ MOCK_DOWNLOADS.length }}건 기준</p>
            </div>
            <PurposeBreakdown :breakdown="purposeBreakdown" />
          </div>

          <div class="bg-white rounded-2xl border border-gray-100 shadow-sm px-6 py-5">
            <div class="mb-4">
              <h2 class="text-sm font-bold text-gray-800">파일 형식 분포</h2>
            </div>
            <div class="space-y-2">
              <div
                v-for="ft in fileTypeStats"
                :key="ft.type"
                class="flex items-center gap-2"
              >
                <span
                  class="text-[10px] font-bold px-1.5 py-0.5 rounded min-w-[40px] text-center"
                  :class="extBadgeClass(ft.type)"
                >{{ ft.type }}</span>
                <div class="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div class="h-full bg-slate-400 rounded-full" :style="{ width: `${ft.pct}%` }" />
                </div>
                <span class="text-[10px] text-gray-500 w-10 text-right">{{ ft.pct }}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import { computed } from 'vue'
import { useDashboardV2 } from '@/composables/useDashboardV2'
import { MOCK_DOWNLOADS } from '@/data/mockData'
import { formatBytes } from '@/utils/format'
import ActivityHeatmap from '@/components/v2/ActivityHeatmap.vue'
import ActivityFeed from '@/components/v2/ActivityFeed.vue'
import CompanyRanking from '@/components/v2/CompanyRanking.vue'
import TopFilesPanel from '@/components/v2/TopFilesPanel.vue'
import PurposeBreakdown from '@/components/v2/PurposeBreakdown.vue'

const todayStr = dayjs().format('YYYY년 MM월 DD일')

const {
  summary,
  heatmapData,
  heatmapMax,
  activityFeed,
  companyRanking,
  fileTypeStats,
  purposeBreakdown,
  topFiles,
} = useDashboardV2()

const heroKpis = computed(() => [
  {
    label: '총 전송 활동',
    value: summary.value.totalActivity.toLocaleString(),
    sub: '업로드 + 다운로드 합산',
    trend: undefined,
  },
  {
    label: '활성 회사 수',
    value: `${summary.value.activeCompanies}개사`,
    sub: '파일 송수신 참여',
    trend: undefined,
  },
  {
    label: '이번 주 업로드',
    value: `${summary.value.thisWeekUploads}건`,
    sub: '최근 7일',
    trend: summary.value.uploadTrend,
  },
  {
    label: '평균 파일 크기',
    value: formatBytes(summary.value.avgBytes),
    sub: `신규 가입 ${summary.value.newUsersThisWeek}명 (7일)`,
    trend: undefined,
  },
])

const EXT_BADGE: Record<string, string> = {
  '.pdf': 'bg-red-50 text-red-600',
  '.xlsx': 'bg-green-50 text-green-700',
  '.docx': 'bg-blue-50 text-blue-700',
  '.pptx': 'bg-orange-50 text-orange-600',
  '.dwg': 'bg-purple-50 text-purple-600',
}

function extBadgeClass(type: string): string {
  return EXT_BADGE[type] ?? 'bg-gray-100 text-gray-500'
}
</script>
