<template>
  <div class="ag-theme-alpine" style="height: 340px; width: 100%">
    <ag-grid-vue
      :row-data="rowData"
      :column-defs="columnDefs"
      :default-col-def="defaultColDef"
      :pagination="true"
      :pagination-page-size="10"
      animate-rows
      style="height: 100%; width: 100%"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { AgGridVue } from 'ag-grid-vue3'
import type { ColDef } from 'ag-grid-community'
import type { DownloadHistory } from '@/types'
import { formatBytes, formatDateTime } from '@/utils/format'

const props = defineProps<{ data: DownloadHistory[] }>()

const rowData = computed(() => props.data)

const defaultColDef: ColDef = {
  sortable: true,
  resizable: true,
  filter: true,
  floatingFilter: true,
}

const columnDefs: ColDef[] = [
  {
    headerName: '다운로드 시간',
    field: 'downloadedAt',
    valueFormatter: (p) => formatDateTime(p.value),
    width: 160,
    sort: 'desc',
  },
  { headerName: '파일명', field: 'fileName', flex: 2, minWidth: 180 },
  {
    headerName: '파일 크기',
    field: 'fileSizeBytes',
    valueFormatter: (p) => formatBytes(p.value),
    width: 110,
    type: 'numericColumn',
  },
  { headerName: '업로더', field: 'uploaderName', width: 100 },
  { headerName: '업로더 회사', field: 'uploaderCompany', width: 130 },
  { headerName: '수신인', field: 'recipientName', width: 100 },
  { headerName: '수신인 회사', field: 'recipientCompany', width: 130 },
  {
    headerName: '전송 목적',
    field: 'purpose',
    width: 110,
    cellStyle: { color: '#6366f1', fontWeight: 500 },
  },
]
</script>
