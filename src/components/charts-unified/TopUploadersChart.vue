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
import type { TopUploader } from '@/types'
import { BLUE_SEQUENTIAL } from './palette'

use([CanvasRenderer, BarChart, GridComponent, TooltipComponent])

const props = defineProps<{ data: TopUploader[] }>()

const option = computed(() => ({
  tooltip: {
    trigger: 'axis',
    formatter: (params: { name: string; value: number }[]) => {
      const p = params[0]
      const item = props.data.find((d) => d.uploaderName === p.name)
      return `${p.name}<br/>${item?.uploaderCompany ?? ''}<br/><b>${p.value}건</b>`
    },
  },
  grid: { top: 8, left: 80, right: 16, bottom: 8 },
  xAxis: { type: 'value', minInterval: 1, axisLabel: { fontSize: 10 } },
  yAxis: {
    type: 'category',
    data: [...props.data].reverse().map((d) => d.uploaderName),
    axisLabel: { fontSize: 11 },
  },
  series: [
    {
      type: 'bar',
      data: [...props.data].reverse().map((d, i) => ({
        value: d.count,
        itemStyle: { color: BLUE_SEQUENTIAL[BLUE_SEQUENTIAL.length - 1 - i], borderRadius: [0, 4, 4, 0] },
      })),
      barMaxWidth: 20,
      label: { show: true, position: 'right', fontSize: 10, color: '#6b7280' },
    },
  ],
}))
</script>
