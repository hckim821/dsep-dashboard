<template>
  <v-chart :option="option" autoresize style="height: 220px" />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { PieChart } from 'echarts/charts'
import { TooltipComponent, LegendComponent } from 'echarts/components'

use([CanvasRenderer, PieChart, TooltipComponent, LegendComponent])

const props = defineProps<{ data: { name: string; value: number }[] }>()

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']

const option = computed(() => ({
  tooltip: { trigger: 'item', formatter: '{b}: {c}건 ({d}%)' },
  legend: { orient: 'vertical', right: 0, top: 'middle', textStyle: { fontSize: 11 } },
  series: [
    {
      type: 'pie',
      radius: ['40%', '70%'],
      center: ['40%', '50%'],
      data: props.data.map((d, i) => ({
        ...d,
        itemStyle: { color: COLORS[i % COLORS.length] },
      })),
      label: { show: false },
      emphasis: { label: { show: true, fontSize: 12, fontWeight: 'bold' } },
    },
  ],
}))
</script>
