<template>
  <div class="min-h-screen bg-gray-50 px-6 py-6">

    <!-- Header -->
    <div class="flex items-center justify-between mb-5">
      <div>
        <h1 class="text-xl font-bold text-gray-800 tracking-tight">DSEP 데이터 대시보드</h1>
        <p class="text-xs text-gray-400 mt-0.5">파일 업로드·다운로드 이력 및 사용자 현황 분석</p>
      </div>
      <div class="flex items-center gap-2 text-xs text-gray-400">
        <span class="inline-flex items-center gap-1">
          <span class="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          실시간 업데이트 중
        </span>
        <span>{{ todayStr }}</span>
      </div>
    </div>

    <!-- Filter Bar -->
    <FilterBar
      v-model:dateRange="filter.dateRange"
      v-model:company="filter.company"
      v-model:uploaderName="filter.uploaderName"
      v-model:searchText="filter.searchText"
      :companies="allCompanies"
      :uploaders="allUploaders"
      class="mb-5"
      @reset="resetFilter"
    />

    <!-- KPI Row -->
    <div class="grid grid-cols-4 xl:grid-cols-8 gap-3 mb-5">
      <KpiCard
        label="전체 사용자"
        :value="kpi.totalUsers"
        unit="명"
        icon="👥"
        :sub="`결재 완료 ${kpi.approvedUsers}명`"
        :badge="`결재율 ${kpi.approvalRate.toFixed(1)}%`"
        badge-class="bg-green-50 text-green-700"
      />
      <KpiCard
        label="전체 업로드"
        :value="kpi.totalUploads"
        unit="건"
        icon="⬆️"
        :sub="`오늘 ${kpi.todayUploads}건 · 7일 ${kpi.week7Uploads}건`"
      />
      <KpiCard
        label="전체 다운로드"
        :value="kpi.totalDownloads"
        unit="건"
        icon="⬇️"
        :sub="`오늘 ${kpi.todayDownloads}건 · 7일 ${kpi.week7Downloads}건`"
      />
      <KpiCard
        label="업로드 총 용량"
        :value="formatTotalGB(kpi.totalUploadBytes)"
        icon="💾"
        :sub="`평균 ${formatBytes(kpi.avgFileBytes)}/건`"
      />
    </div>

    <!-- Charts Row 1: Daily Usage + Company Receive -->
    <div class="grid grid-cols-3 gap-4 mb-4">
      <SectionCard title="일일 업로드/다운로드 추이 (최근 30일)" class="col-span-2">
        <DailyUsageChart :data="dailyStats" />
      </SectionCard>
      <SectionCard title="회사별 수신 건수 TOP 10">
        <CompanyReceiveChart :data="companyReceiveStats" />
      </SectionCard>
    </div>

    <!-- Charts Row 2: Top Uploaders + Purpose + Company Compare -->
    <div class="grid grid-cols-3 gap-4 mb-4">
      <SectionCard title="상위 업로더 TOP 10">
        <TopUploadersChart :data="topUploaders" />
      </SectionCard>
      <SectionCard title="다운로드 목적 분포">
        <PurposeChart :data="purposeStats" />
      </SectionCard>
      <SectionCard title="회사별 업로드 vs 수신 비교">
        <CompanyCompareChart :data="companyUploadVsDownload" />
      </SectionCard>
    </div>

    <!-- Tables -->
    <div class="grid grid-cols-1 gap-4">
      <SectionCard title="업로드 히스토리">
        <template #header-right>
          <span class="text-xs text-gray-400 bg-blue-50 text-blue-600 rounded-full px-2 py-0.5 font-medium">
            {{ filteredUploads.length }}건
          </span>
        </template>
        <UploadTable :data="filteredUploads" />
      </SectionCard>

      <SectionCard title="다운로드 히스토리">
        <template #header-right>
          <span class="text-xs text-gray-400 bg-green-50 text-green-600 rounded-full px-2 py-0.5 font-medium">
            {{ filteredDownloads.length }}건
          </span>
        </template>
        <DownloadTable :data="filteredDownloads" />
      </SectionCard>
    </div>

  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import { useDashboard } from '@/composables/useDashboard'
import { formatTotalGB, formatBytes } from '@/utils/format'
import FilterBar from '@/components/FilterBar.vue'
import KpiCard from '@/components/KpiCard.vue'
import SectionCard from '@/components/SectionCard.vue'
import DailyUsageChart from '@/components/charts/DailyUsageChart.vue'
import CompanyReceiveChart from '@/components/charts/CompanyReceiveChart.vue'
import TopUploadersChart from '@/components/charts/TopUploadersChart.vue'
import PurposeChart from '@/components/charts/PurposeChart.vue'
import CompanyCompareChart from '@/components/charts/CompanyCompareChart.vue'
import UploadTable from '@/components/tables/UploadTable.vue'
import DownloadTable from '@/components/tables/DownloadTable.vue'

const todayStr = dayjs().format('YYYY년 MM월 DD일')

const {
  filter,
  allCompanies,
  allUploaders,
  filteredUploads,
  filteredDownloads,
  kpi,
  dailyStats,
  companyReceiveStats,
  topUploaders,
  purposeStats,
  companyUploadVsDownload,
  resetFilter,
} = useDashboard()
</script>
