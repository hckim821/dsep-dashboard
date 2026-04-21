import { computed, ref } from 'vue'
import dayjs from 'dayjs'
import { MOCK_USERS, MOCK_UPLOADS, MOCK_DOWNLOADS } from '@/data/mockData'

type RangeKey = '7d' | '14d' | '30d' | 'all'

function presetDates(r: RangeKey): { from: string; to: string } | null {
  if (r === 'all') return null
  const days = r === '7d' ? 7 : r === '14d' ? 14 : 30
  const today = dayjs().startOf('day')
  return {
    from: today.subtract(days - 1, 'day').format('YYYY-MM-DD'),
    to: today.format('YYYY-MM-DD'),
  }
}

export function useDashboardV3() {
  const range = ref<RangeKey>('30d')
  const company = ref<string>('all')
  const user = ref<string>('all')

  const preset = presetDates('30d')!
  const dateFrom = ref<string>(preset.from)
  const dateTo = ref<string>(preset.to)

  const today = dayjs().startOf('day')

  function setRange(r: RangeKey) {
    range.value = r
    const p = presetDates(r)
    if (p) { dateFrom.value = p.from; dateTo.value = p.to }
    else { dateFrom.value = ''; dateTo.value = '' }
  }

  const allCompanies = computed(() =>
    [...new Set([
      ...MOCK_UPLOADS.map(u => u.uploaderCompany),
      ...MOCK_DOWNLOADS.map(d => d.recipientCompany),
    ])].sort()
  )

  const allUsers = computed(() =>
    [...new Set(MOCK_UPLOADS.map(u => u.uploaderName))].sort()
  )

  const filteredUploads = computed(() =>
    MOCK_UPLOADS.filter(u => {
      if (dateFrom.value && dayjs(u.uploadedAt).isBefore(dayjs(dateFrom.value))) return false
      if (dateTo.value && dayjs(u.uploadedAt).isAfter(dayjs(dateTo.value).endOf('day'))) return false
      if (company.value !== 'all' && u.uploaderCompany !== company.value) return false
      if (user.value !== 'all' && u.uploaderName !== user.value) return false
      return true
    })
  )

  const filteredDownloads = computed(() =>
    MOCK_DOWNLOADS.filter(d => {
      if (dateFrom.value && dayjs(d.downloadedAt).isBefore(dayjs(dateFrom.value))) return false
      if (dateTo.value && dayjs(d.downloadedAt).isAfter(dayjs(dateTo.value).endOf('day'))) return false
      if (company.value !== 'all' && d.uploaderCompany !== company.value && d.recipientCompany !== company.value) return false
      if (user.value !== 'all' && d.uploaderName !== user.value && d.recipientName !== user.value) return false
      return true
    })
  )

  function dailyCounts(items: { uploadedAt?: string; downloadedAt?: string }[], field: 'uploadedAt' | 'downloadedAt', days: number) {
    return Array.from({ length: days }, (_, i) => {
      const d = today.subtract(days - 1 - i, 'day')
      const ds = d.format('YYYY-MM-DD')
      return items.filter(x => dayjs((x as any)[field]).format('YYYY-MM-DD') === ds).length
    })
  }

  const kpis = computed(() => {
    const approved = MOCK_USERS.filter(u => u.approved)
    const totalBytes = filteredUploads.value.reduce((s, u) => s + u.fileSizeBytes, 0)
    const avgFileSize = filteredUploads.value.length ? totalBytes / filteredUploads.value.length : 0

    const uploadsToday = filteredUploads.value.filter(u => dayjs(u.uploadedAt).isAfter(today)).length
    const downloadsToday = filteredDownloads.value.filter(d => dayjs(d.downloadedAt).isAfter(today)).length

    const d7start = today.subtract(6, 'day')
    const d14start = today.subtract(13, 'day')
    const uploads7d = filteredUploads.value.filter(u => dayjs(u.uploadedAt).isAfter(d7start)).length
    const downloads7d = filteredDownloads.value.filter(d => dayjs(d.downloadedAt).isAfter(d7start)).length
    const uploadsPrev7 = filteredUploads.value.filter(u => {
      const t = dayjs(u.uploadedAt)
      return t.isAfter(d14start) && t.isBefore(d7start)
    }).length
    const downloadsPrev7 = filteredDownloads.value.filter(d => {
      const t = dayjs(d.downloadedAt)
      return t.isAfter(d14start) && t.isBefore(d7start)
    }).length

    const uploadSpark = dailyCounts(filteredUploads.value, 'uploadedAt', 14)
    const downloadSpark = dailyCounts(filteredDownloads.value, 'downloadedAt', 14)

    return {
      totalUsers: MOCK_USERS.length,
      approvedUsers: approved.length,
      approvalRate: (approved.length / MOCK_USERS.length) * 100,
      totalBytes,
      avgFileSize,
      uploadsToday,
      downloadsToday,
      uploads7d,
      downloads7d,
      uploadsDeltaPct: uploadsPrev7 ? ((uploads7d - uploadsPrev7) / uploadsPrev7) * 100 : 0,
      downloadsDeltaPct: downloadsPrev7 ? ((downloads7d - downloadsPrev7) / downloadsPrev7) * 100 : 0,
      uploadSpark,
      downloadSpark,
    }
  })

  const dailyUsage = computed(() => {
    // Build day range from dateFrom→dateTo, or last 30 days for 'all'
    const from = dateFrom.value ? dayjs(dateFrom.value) : today.subtract(29, 'day')
    const to = dateTo.value ? dayjs(dateTo.value) : today
    const days = Math.max(1, to.diff(from, 'day') + 1)
    return Array.from({ length: days }, (_, i) => {
      const d = from.add(i, 'day')
      const ds = d.format('YYYY-MM-DD')
      return {
        date: d.format('MM/DD'),
        uploads: filteredUploads.value.filter(u => dayjs(u.uploadedAt).format('YYYY-MM-DD') === ds).length,
        downloads: filteredDownloads.value.filter(x => dayjs(x.downloadedAt).format('YYYY-MM-DD') === ds).length,
      }
    })
  })

  const topUploaders = computed(() => {
    const m = new Map<string, { sub: string; value: number }>()
    for (const u of filteredUploads.value) {
      const e = m.get(u.uploaderName)
      if (e) e.value++
      else m.set(u.uploaderName, { sub: u.uploaderCompany, value: 1 })
    }
    return [...m.entries()]
      .map(([label, { sub, value }]) => ({ label, sub, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10)
  })

  const companyReceived = computed(() => {
    const m = new Map<string, number>()
    for (const d of filteredDownloads.value) m.set(d.recipientCompany, (m.get(d.recipientCompany) ?? 0) + 1)
    return [...m.entries()]
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10)
  })

  const companyUploaded = computed(() => {
    const m = new Map<string, number>()
    for (const u of filteredUploads.value) m.set(u.uploaderCompany, (m.get(u.uploaderCompany) ?? 0) + 1)
    return [...m.entries()]
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10)
  })

  const purposeBreakdown = computed(() => {
    const m = new Map<string, number>()
    for (const d of filteredDownloads.value) m.set(d.purpose, (m.get(d.purpose) ?? 0) + 1)
    return [...m.entries()]
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
  })

  const recentActivity = computed(() => {
    const items = [
      ...filteredUploads.value.slice(0, 30).map(u => ({ type: 'upload' as const, time: u.uploadedAt, name: u.uploaderName, company: u.uploaderCompany, fileName: u.fileName, fileSize: u.fileSizeBytes, recipientName: '', recipientCompany: '', purpose: '' })),
      ...filteredDownloads.value.slice(0, 30).map(d => ({ type: 'download' as const, time: d.downloadedAt, name: d.uploaderName, company: d.uploaderCompany, fileName: d.fileName, fileSize: d.fileSizeBytes, recipientName: d.recipientName, recipientCompany: d.recipientCompany, purpose: d.purpose })),
    ]
    return items.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 8)
  })

  function resetFilters() {
    setRange('30d')
    company.value = 'all'
    user.value = 'all'
  }

  return {
    range, company, user,
    dateFrom, dateTo,
    allCompanies, allUsers,
    filteredUploads, filteredDownloads,
    kpis, dailyUsage,
    topUploaders, companyReceived, companyUploaded,
    purposeBreakdown, recentActivity,
    setRange, resetFilters,
  }
}
