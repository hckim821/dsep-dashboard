<template>
  <v-chart :option="option" autoresize style="height: 240px" />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { BarChart } from 'echarts/charts'
import { GridComponent, TooltipComponent } from 'echarts/components'
import type { CompanyReceiveStats } from '@/types'

use([CanvasRenderer, BarChart, GridComponent, TooltipComponent])

const props = defineProps<{ data: CompanyReceiveStats[] }>()

const PALETTE = ['#6366f1', '#8b5cf6', '#a78bfa', '#c4b5fd', '#ddd6fe', '#818cf8', '#7c3aed', '#5b21b6', '#4c1d95', '#ede9fe']

const option = computed(() => ({
  tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
  grid: { top: 8, left: 80, right: 16, bottom: 8 },
  xAxis: { type: 'value', axisLabel: { fontSize: 10 }, minInterval: 1 },
  yAxis: {
    type: 'category',
    data: [...props.data].reverse().map((d) => d.company),
    axisLabel: { fontSize: 11 },
  },
  series: [
    {
      type: 'bar',
      data: [...props.data].reverse().map((d, i) => ({
        value: d.count,
        itemStyle: { color: PALETTE[i % PALETTE.length], borderRadius: [0, 4, 4, 0] },
      })),
      barMaxWidth: 20,
      label: { show: true, position: 'right', fontSize: 10, color: '#6b7280' },
    },
  ],
}))
</script>
