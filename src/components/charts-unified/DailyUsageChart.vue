<template>
  <v-chart :option="option" autoresize style="height: 240px" />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { BarChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components'
import type { DailyStats } from '@/types'
import { UPLOAD_COLOR, DOWNLOAD_COLOR } from './palette'

use([CanvasRenderer, BarChart, GridComponent, TooltipComponent, LegendComponent])

const props = defineProps<{ data: DailyStats[] }>()

const option = computed(() => ({
  tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
  legend: { data: ['업로드', '다운로드'], bottom: 0, textStyle: { fontSize: 11 } },
  grid: { top: 12, left: 40, right: 16, bottom: 36 },
  xAxis: {
    type: 'category',
    data: props.data.map((d) => d.date),
    axisLabel: { fontSize: 10, interval: 4 },
    axisTick: { show: false },
  },
  yAxis: { type: 'value', minInterval: 1, axisLabel: { fontSize: 10 } },
  series: [
    {
      name: '업로드',
      type: 'bar',
      data: props.data.map((d) => d.uploads),
      itemStyle: { color: UPLOAD_COLOR, borderRadius: [3, 3, 0, 0] },
      barMaxWidth: 14,
    },
    {
      name: '다운로드',
      type: 'bar',
      data: props.data.map((d) => d.downloads),
      itemStyle: { color: DOWNLOAD_COLOR, borderRadius: [3, 3, 0, 0] },
      barMaxWidth: 14,
    },
  ],
}))
</script>
