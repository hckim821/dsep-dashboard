import { computed, ref } from 'vue'
import dayjs from 'dayjs'
import { MOCK_USERS, MOCK_UPLOADS, MOCK_DOWNLOADS } from '@/data/mockData'
import type { FilterState, DailyStats, CompanyReceiveStats, TopUploader } from '@/types'

export function useDashboard() {
  const filter = ref<FilterState>({
    dateRange: null,
    company: null,
    uploaderName: null,
    searchText: '',
  })

  const allCompanies = computed(() =>
    [...new Set([
      ...MOCK_UPLOADS.map((u) => u.uploaderCompany),
      ...MOCK_DOWNLOADS.map((d) => d.uploaderCompany),
      ...MOCK_DOWNLOADS.map((d) => d.recipientCompany),
    ])].sort()
  )

  const allUploaders = computed(() =>
    [...new Set(MOCK_UPLOADS.map((u) => u.uploaderName))].sort()
  )

  function inDateRange(isoDate: string): boolean {
    if (!filter.value.dateRange) return true
    const [start, end] = filter.value.dateRange
    const d = dayjs(isoDate)
    return d.isAfter(dayjs(start).subtract(1, 'ms')) && d.isBefore(dayjs(end).add(1, 'day'))
  }

  const filteredUploads = computed(() =>
    MOCK_UPLOADS.filter((u) => {
      if (!inDateRange(u.uploadedAt)) return false
      if (filter.value.company && u.uploaderCompany !== filter.value.company) return false
      if (filter.value.uploaderName && u.uploaderName !== filter.value.uploaderName) return false
      const q = filter.value.searchText.toLowerCase()
      if (q && !u.fileName.toLowerCase().includes(q) && !u.uploaderName.toLowerCase().includes(q)) return false
      return true
    })
  )

  const filteredDownloads = computed(() =>
    MOCK_DOWNLOADS.filter((d) => {
      if (!inDateRange(d.downloadedAt)) return false
      if (filter.value.company && d.uploaderCompany !== filter.value.company && d.recipientCompany !== filter.value.company) return false
      if (filter.value.uploaderName && d.uploaderName !== filter.value.uploaderName) return false
      const q = filter.value.searchText.toLowerCase()
      if (q && !d.fileName.toLowerCase().includes(q) && !d.uploaderName.toLowerCase().includes(q) && !d.recipientName.toLowerCase().includes(q)) return false
      return true
    })
  )

  const today = dayjs().startOf('day')

  const kpi = computed(() => {
    const totalUsers = MOCK_USERS.length
    const approvedUsers = MOCK_USERS.filter((u) => u.approved).length
    const approvalRate = totalUsers > 0 ? (approvedUsers / totalUsers) * 100 : 0

    const totalUploadBytes = filteredUploads.value.reduce((s, u) => s + u.fileSizeBytes, 0)
    const avgFileBytes = filteredUploads.value.length > 0
      ? totalUploadBytes / filteredUploads.value.length
      : 0

    const todayUploads = filteredUploads.value.filter((u) => dayjs(u.uploadedAt).isAfter(today)).length
    const todayDownloads = filteredDownloads.value.filter((d) => dayjs(d.downloadedAt).isAfter(today)).length

    const week7Uploads = filteredUploads.value.filter((u) => dayjs(u.uploadedAt).isAfter(today.subtract(7, 'day'))).length
    const week7Downloads = filteredDownloads.value.filter((d) => dayjs(d.downloadedAt).isAfter(today.subtract(7, 'day'))).length

    return {
      totalUsers,
      approvedUsers,
      approvalRate,
      totalUploadBytes,
      avgFileBytes,
      todayUploads,
      todayDownloads,
      week7Uploads,
      week7Downloads,
      totalUploads: filteredUploads.value.length,
      totalDownloads: filteredDownloads.value.length,
    }
  })

  const dailyStats = computed((): DailyStats[] => {
    const days = 30
    return Array.from({ length: days }, (_, i) => {
      const date = today.subtract(days - 1 - i, 'day')
      const dateStr = date.format('YYYY-MM-DD')
      const label = date.format('MM/DD')
      return {
        date: label,
        uploads: filteredUploads.value.filter((u) =>
          dayjs(u.uploadedAt).format('YYYY-MM-DD') === dateStr
        ).length,
        downloads: filteredDownloads.value.filter((d) =>
          dayjs(d.downloadedAt).format('YYYY-MM-DD') === dateStr
        ).length,
      }
    })
  })

  const companyReceiveStats = computed((): CompanyReceiveStats[] => {
    const map = new Map<string, number>()
    filteredDownloads.value.forEach((d) => {
      map.set(d.recipientCompany, (map.get(d.recipientCompany) ?? 0) + 1)
    })
    return [...map.entries()]
      .map(([company, count]) => ({ company, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
  })

  const topUploaders = computed((): TopUploader[] => {
    const map = new Map<string, { company: string; count: number }>()
    filteredUploads.value.forEach((u) => {
      const existing = map.get(u.uploaderName)
      if (existing) {
        existing.count++
      } else {
        map.set(u.uploaderName, { company: u.uploaderCompany, count: 1 })
      }
    })
    return [...map.entries()]
      .map(([uploaderName, { company: uploaderCompany, count }]) => ({ uploaderName, uploaderCompany, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
  })

  const purposeStats = computed(() => {
    const map = new Map<string, number>()
    filteredDownloads.value.forEach((d) => {
      map.set(d.purpose, (map.get(d.purpose) ?? 0) + 1)
    })
    return [...map.entries()]
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
  })

  const companyUploadVsDownload = computed(() => {
    const companies = allCompanies.value.slice(0, 8)
    return companies.map((company) => ({
      company,
      uploads: filteredUploads.value.filter((u) => u.uploaderCompany === company).length,
      downloads: filteredDownloads.value.filter((d) => d.recipientCompany === company).length,
    }))
  })

  function resetFilter() {
    filter.value = { dateRange: null, company: null, uploaderName: null, searchText: '' }
  }

  return {
    filter,
    allCompanies,
    allUploaders,
    filteredUploads,
    filteredDownloads,
    kpi,
    dailyStats,
    companyReceiveStats,
    topUploaders,
    purposeStats,
    companyUploadVsDownload,
    resetFilter,
  }
}
