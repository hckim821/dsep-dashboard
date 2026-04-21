<template>
  <div class="bg-white rounded-xl border border-gray-100 shadow-sm px-5 py-3 flex flex-wrap items-center gap-3">
    <span class="text-xs font-semibold text-gray-500 uppercase tracking-wide mr-1">필터</span>

    <a-range-picker
      v-model:value="localDateRange"
      size="small"
      format="YYYY-MM-DD"
      :placeholder="['시작일', '종료일']"
      class="w-56"
      @change="onDateChange"
    />

    <a-select
      v-model:value="localCompany"
      size="small"
      placeholder="회사 전체"
      allow-clear
      class="w-40"
      @change="emit('update:company', localCompany ?? null)"
    >
      <a-select-option v-for="c in companies" :key="c" :value="c">{{ c }}</a-select-option>
    </a-select>

    <a-select
      v-model:value="localUploader"
      size="small"
      placeholder="업로더 전체"
      allow-clear
      show-search
      class="w-36"
      @change="emit('update:uploaderName', localUploader ?? null)"
    >
      <a-select-option v-for="u in uploaders" :key="u" :value="u">{{ u }}</a-select-option>
    </a-select>

    <a-input-search
      v-model:value="localSearch"
      size="small"
      placeholder="파일명 / 사용자 검색"
      class="w-44"
      @search="emit('update:searchText', localSearch)"
      @change="emit('update:searchText', localSearch)"
    />

    <a-button size="small" @click="onReset">초기화</a-button>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import type { Dayjs } from 'dayjs'

const props = defineProps<{
  companies: string[]
  uploaders: string[]
  dateRange: [string, string] | null
  company: string | null
  uploaderName: string | null
  searchText: string
}>()

const emit = defineEmits<{
  (e: 'update:dateRange', v: [string, string] | null): void
  (e: 'update:company', v: string | null): void
  (e: 'update:uploaderName', v: string | null): void
  (e: 'update:searchText', v: string): void
  (e: 'reset'): void
}>()

const localDateRange = ref<[Dayjs, Dayjs] | null>(null)
const localCompany = ref<string | null>(null)
const localUploader = ref<string | null>(null)
const localSearch = ref('')

watch(() => props.dateRange, (v) => { if (!v) localDateRange.value = null })
watch(() => props.company, (v) => { localCompany.value = v })
watch(() => props.uploaderName, (v) => { localUploader.value = v })
watch(() => props.searchText, (v) => { localSearch.value = v })

function onDateChange(dates: [Dayjs, Dayjs] | null) {
  if (!dates) {
    emit('update:dateRange', null)
  } else {
    emit('update:dateRange', [dates[0].format('YYYY-MM-DD'), dates[1].format('YYYY-MM-DD')])
  }
}

function onReset() {
  localDateRange.value = null
  localCompany.value = null
  localUploader.value = null
  localSearch.value = ''
  emit('reset')
}
</script>
