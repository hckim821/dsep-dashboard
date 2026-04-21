<template>
  <div class="ag-theme-alpine" style="height: 340px; width: 100%">
    <ag-grid-vue
      :row-data="rowData"
      :column-defs="columnDefs"
      :default-col-def="defaultColDef"
      :pagination="true"
      :pagination-page-size="10"
      :suppress-pagination-panel="false"
      animate-rows
      style="height: 100%; width: 100%"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { AgGridVue } from 'ag-grid-vue3'
import type { ColDef } from 'ag-grid-community'
import type { UploadHistory } from '@/types'
import { formatBytes, formatDateTime } from '@/utils/format'

const props = defineProps<{ data: UploadHistory[] }>()

const rowData = computed(() => props.data)

const defaultColDef: ColDef = {
  sortable: true,
  resizable: true,
  filter: true,
  floatingFilter: true,
  suppressMovable: false,
}

const columnDefs: ColDef[] = [
  {
    headerName: '업로드 시간',
    field: 'uploadedAt',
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
  { headerName: '업로더', field: 'uploaderName', width: 110 },
  { headerName: '회사', field: 'uploaderCompany', width: 140 },
]
</script>
