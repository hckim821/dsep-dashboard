<template>
  <svg :width="width" :height="height" style="display:block;overflow:visible">
    <polygon :points="areaPoints" :fill="color" opacity="0.12" />
    <polyline :points="linePoints" fill="none" :stroke="color" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  data: number[]
  color?: string
  width?: number
  height?: number
}>(), { color: '#4F46E5', width: 60, height: 22 })

const linePoints = computed(() => {
  const d = props.data
  if (!d.length) return ''
  const max = Math.max(...d, 1)
  const min = Math.min(...d, 0)
  const range = max - min || 1
  const step = props.width / Math.max(d.length - 1, 1)
  return d.map((v, i) => `${i * step},${props.height - ((v - min) / range) * props.height}`).join(' ')
})

const areaPoints = computed(() => {
  const d = props.data
  if (!d.length) return ''
  const step = props.width / Math.max(d.length - 1, 1)
  return `0,${props.height} ${linePoints.value} ${(d.length - 1) * step},${props.height}`
})
</script>
