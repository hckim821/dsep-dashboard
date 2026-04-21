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
import { UPLOAD_COLOR, DOWNLOAD_COLOR } from './palette'

use([CanvasRenderer, BarChart, GridComponent, TooltipComponent, LegendComponent])

const props = defineProps<{
  data: { company: string; uploads: number; downloads: number }[]
}>()

const option = computed(() => ({
  tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
  legend: { data: ['업로드', '수신'], bottom: 0, textStyle: { fontSize: 11 } },
  grid: { top: 12, left: 8, right: 8, bottom: 36, containLabel: true },
  xAxis: {
    type: 'category',
    data: props.data.map((d) => d.company),
    axisLabel: { fontSize: 10, rotate: 20 },
    axisTick: { show: false },
  },
  yAxis: { type: 'value', minInterval: 1, axisLabel: { fontSize: 10 } },
  series: [
    {
      name: '업로드',
      type: 'bar',
      data: props.data.map((d) => d.uploads),
      itemStyle: { color: UPLOAD_COLOR, borderRadius: [3, 3, 0, 0] },
      barMaxWidth: 16,
    },
    {
      name: '수신',
      type: 'bar',
      data: props.data.map((d) => d.downloads),
      itemStyle: { color: DOWNLOAD_COLOR, borderRadius: [3, 3, 0, 0] },
      barMaxWidth: 16,
    },
  ],
}))
</script>
