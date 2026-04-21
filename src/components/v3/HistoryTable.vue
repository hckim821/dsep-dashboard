<template>
  <div>
    <div class="flex items-center justify-between mb-3">
      <div class="relative">
        <svg class="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.3-4.3" />
        </svg>
        <input
          v-model="search"
          @input="page = 0"
          placeholder="파일명, 사용자, 회사 검색…"
          class="pl-8 pr-3 py-1.5 w-64 rounded-lg border border-slate-200 bg-white text-[12.5px] text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50"
        />
      </div>
      <span class="text-[12px] text-slate-500 tabular-nums">{{ filtered.length.toLocaleString() }}건</span>
    </div>

    <div class="overflow-x-auto rounded-lg border border-slate-200">
      <table class="w-full text-[12.5px]">
        <thead class="bg-slate-50">
          <tr>
            <th
              v-for="col in columns" :key="col.key"
              class="text-left font-semibold text-slate-600 px-3 py-2.5 border-b border-slate-200 cursor-pointer hover:bg-slate-100/60 whitespace-nowrap"
              :class="col.align === 'right' ? 'text-right' : ''"
              :style="col.width ? `width:${col.width}px` : ''"
              @click="toggleSort(col.key)"
            >
              <span class="inline-flex items-center gap-1">
                {{ col.label }}
                <svg v-if="sortKey === col.key" width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                  <path v-if="sortDir === 'asc'" d="M7 14l5-5 5 5" />
                  <path v-else d="M7 10l5 5 5-5" />
                </svg>
              </span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, i) in pageRows" :key="i" class="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/60">
            <td
              v-for="col in columns" :key="col.key"
              class="px-3 py-2.5 text-slate-700"
              :class="[col.align === 'right' ? 'text-right tabular-nums' : '', col.mono ? 'font-mono text-[12px]' : '']"
              :style="col.width ? `width:${col.width}px` : ''"
            >
              <template v-if="col.slot === 'fileName'">
                <span class="inline-flex items-center gap-1.5 min-w-0">
                  <span class="inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset shrink-0" :class="extClass(row[col.key])">
                    {{ extName(row[col.key]) }}
                  </span>
                  <span class="truncate font-medium text-slate-800">{{ row[col.key] }}</span>
                </span>
              </template>
              <template v-else-if="col.slot === 'purpose'">
                <span class="inline-flex items-center rounded-full bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-100 px-2 py-0.5 text-[11px] font-medium">
                  {{ row[col.key] }}
                </span>
              </template>
              <template v-else-if="col.slot === 'size'">
                {{ formatBytes(row[col.key]) }}
              </template>
              <template v-else>{{ row[col.key] }}</template>
            </td>
          </tr>
          <tr v-if="pageRows.length === 0">
            <td :colspan="columns.length" class="px-3 py-8 text-center text-slate-400">검색 결과 없음</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="totalPages > 1" class="flex items-center justify-between mt-3 text-[12px] text-slate-500">
      <span class="tabular-nums">{{ page + 1 }} / {{ totalPages }} 페이지</span>
      <div class="flex items-center gap-1">
        <button @click="page = Math.max(0, page - 1)" :disabled="page === 0"
                class="px-2.5 py-1 rounded-md border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed">이전</button>
        <button @click="page = Math.min(totalPages - 1, page + 1)" :disabled="page >= totalPages - 1"
                class="px-2.5 py-1 rounded-md border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed">다음</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { formatBytes } from '@/utils/format'

const props = withDefaults(defineProps<{
  rows: Record<string, any>[]
  columns: { key: string; label: string; width?: number; align?: string; mono?: boolean; slot?: string }[]
  pageSize?: number
}>(), { pageSize: 10 })

const search = ref('')
const page = ref(0)
const sortKey = ref(props.columns[0]?.key ?? '')
const sortDir = ref<'asc' | 'desc'>('desc')

function toggleSort(key: string) {
  if (sortKey.value === key) sortDir.value = sortDir.value === 'desc' ? 'asc' : 'desc'
  else { sortKey.value = key; sortDir.value = 'desc' }
  page.value = 0
}

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  let out = props.rows
  if (q) out = out.filter(r => props.columns.some(c => String(r[c.key] ?? '').toLowerCase().includes(q)))
  return [...out].sort((a, b) => {
    const va = a[sortKey.value], vb = b[sortKey.value]
    if (va == null) return 1; if (vb == null) return -1
    if (va < vb) return sortDir.value === 'asc' ? -1 : 1
    if (va > vb) return sortDir.value === 'asc' ? 1 : -1
    return 0
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / props.pageSize)))
const pageRows = computed(() => filtered.value.slice(page.value * props.pageSize, (page.value + 1) * props.pageSize))

const EXT_COLORS: Record<string, string> = {
  PDF: 'bg-rose-50 text-rose-700 ring-rose-200',
  XLSX: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  DOCX: 'bg-sky-50 text-sky-700 ring-sky-200',
  CSV: 'bg-amber-50 text-amber-700 ring-amber-200',
  PPTX: 'bg-orange-50 text-orange-700 ring-orange-200',
  DWG: 'bg-purple-50 text-purple-700 ring-purple-200',
}

function extName(name: string) {
  return (name?.split('.').pop() ?? '').toUpperCase()
}

function extClass(name: string) {
  return EXT_COLORS[extName(name)] ?? 'bg-slate-50 text-slate-600 ring-slate-200'
}
</script>
