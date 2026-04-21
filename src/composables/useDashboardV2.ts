import { computed } from 'vue'
import dayjs from 'dayjs'
import { MOCK_USERS, MOCK_UPLOADS, MOCK_DOWNLOADS } from '@/data/mockData'

const today = dayjs().startOf('day')

export function useDashboardV2() {

  /* ── 핵심 요약 지표 ── */
  const summary = computed(() => {
    const totalActivity = MOCK_UPLOADS.length + MOCK_DOWNLOADS.length
    const activeCompanies = new Set([
      ...MOCK_UPLOADS.map((u) => u.uploaderCompany),
      ...MOCK_DOWNLOADS.map((d) => d.recipientCompany),
    ]).size

    const week7Start = today.subtract(7, 'day')
    const prevWeekStart = today.subtract(14, 'day')

    const thisWeekUploads = MOCK_UPLOADS.filter((u) => dayjs(u.uploadedAt).isAfter(week7Start)).length
    const prevWeekUploads = MOCK_UPLOADS.filter((u) => {
      const d = dayjs(u.uploadedAt)
      return d.isAfter(prevWeekStart) && d.isBefore(week7Start)
    }).length
    const uploadTrend = prevWeekUploads === 0 ? 100 : Math.round(((thisWeekUploads - prevWeekUploads) / prevWeekUploads) * 100)

    const totalBytes = MOCK_UPLOADS.reduce((s, u) => s + u.fileSizeBytes, 0)
    const avgBytes = MOCK_UPLOADS.length > 0 ? totalBytes / MOCK_UPLOADS.length : 0

    const newUsersThisWeek = MOCK_USERS.filter((u) => dayjs(u.createdAt).isAfter(week7Start)).length

    return {
      totalActivity,
      activeCompanies,
      approvalRate: Math.round((MOCK_USERS.filter((u) => u.approved).length / MOCK_USERS.length) * 100),
      avgBytes,
      uploadTrend,
      newUsersThisWeek,
      thisWeekUploads,
      thisWeekDownloads: MOCK_DOWNLOADS.filter((d) => dayjs(d.downloadedAt).isAfter(week7Start)).length,
    }
  })

  /* ── 30일 히트맵 데이터 ── */
  const heatmapData = computed(() =>
    Array.from({ length: 30 }, (_, i) => {
      const date = today.subtract(29 - i, 'day')
      const dateStr = date.format('YYYY-MM-DD')
      const uploads = MOCK_UPLOADS.filter((u) => dayjs(u.uploadedAt).format('YYYY-MM-DD') === dateStr).length
      const downloads = MOCK_DOWNLOADS.filter((d) => dayjs(d.downloadedAt).format('YYYY-MM-DD') === dateStr).length
      return {
        date: dateStr,
        label: date.format('M/D'),
        dayOfWeek: date.day(),
        uploads,
        downloads,
        total: uploads + downloads,
      }
    })
  )

  const heatmapMax = computed(() => Math.max(...heatmapData.value.map((d) => d.total), 1))

  /* ── 최근 활동 피드 (업로드 + 다운로드 통합, 최신 20개) ── */
  const activityFeed = computed(() => {
    type FeedItem = {
      id: string
      type: 'upload' | 'download'
      at: string
      fileName: string
      fileSizeBytes: number
      actor: string
      company: string
      target?: string
      targetCompany?: string
      purpose?: string
    }

    const uploads: FeedItem[] = MOCK_UPLOADS.map((u) => ({
      id: u.id,
      type: 'upload' as const,
      at: u.uploadedAt,
      fileName: u.fileName,
      fileSizeBytes: u.fileSizeBytes,
      actor: u.uploaderName,
      company: u.uploaderCompany,
    }))

    const downloads: FeedItem[] = MOCK_DOWNLOADS.map((d) => ({
      id: d.id,
      type: 'download' as const,
      at: d.downloadedAt,
      fileName: d.fileName,
      fileSizeBytes: d.fileSizeBytes,
      actor: d.uploaderName,
      company: d.uploaderCompany,
      target: d.recipientName,
      targetCompany: d.recipientCompany,
      purpose: d.purpose,
    }))

    return [...uploads, ...downloads]
      .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
      .slice(0, 24)
  })

  /* ── 회사 파워 랭킹 (업로드 + 수신 가중합) ── */
  const companyRanking = computed(() => {
    const map = new Map<string, { uploads: number; receives: number; users: number }>()

    MOCK_UPLOADS.forEach((u) => {
      const e = map.get(u.uploaderCompany) ?? { uploads: 0, receives: 0, users: 0 }
      e.uploads++
      map.set(u.uploaderCompany, e)
    })
    MOCK_DOWNLOADS.forEach((d) => {
      const e = map.get(d.recipientCompany) ?? { uploads: 0, receives: 0, users: 0 }
      e.receives++
      map.set(d.recipientCompany, e)
    })
    MOCK_USERS.forEach((u) => {
      const e = map.get(u.company) ?? { uploads: 0, receives: 0, users: 0 }
      e.users++
      map.set(u.company, e)
    })

    return [...map.entries()]
      .map(([company, stats]) => ({
        company,
        ...stats,
        score: stats.uploads * 2 + stats.receives,
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
  })

  /* ── 파일명 패턴 인사이트 (확장자별 분포) ── */
  const fileTypeStats = computed(() => {
    const allFiles = [
      ...MOCK_UPLOADS.map((u) => u.fileName),
      ...MOCK_DOWNLOADS.map((d) => d.fileName),
    ]
    const ext = new Map<string, number>()
    allFiles.forEach((name) => {
      const e = name.split('.').pop()?.toLowerCase() ?? '기타'
      ext.set(e, (ext.get(e) ?? 0) + 1)
    })
    const total = allFiles.length
    return [...ext.entries()]
      .map(([type, count]) => ({ type: `.${type}`, count, pct: Math.round((count / total) * 100) }))
      .sort((a, b) => b.count - a.count)
  })

  /* ── 전송 목적별 비중 ── */
  const purposeBreakdown = computed(() => {
    const map = new Map<string, number>()
    MOCK_DOWNLOADS.forEach((d) => {
      map.set(d.purpose, (map.get(d.purpose) ?? 0) + 1)
    })
    const total = MOCK_DOWNLOADS.length
    return [...map.entries()]
      .map(([purpose, count]) => ({ purpose, count, pct: Math.round((count / total) * 100) }))
      .sort((a, b) => b.count - a.count)
  })

  /* ── 자주 전송된 파일명 TOP 10 ── */
  const topFiles = computed(() => {
    const map = new Map<string, { uploads: number; downloads: number }>()
    MOCK_UPLOADS.forEach((u) => {
      const e = map.get(u.fileName) ?? { uploads: 0, downloads: 0 }
      e.uploads++
      map.set(u.fileName, e)
    })
    MOCK_DOWNLOADS.forEach((d) => {
      const e = map.get(d.fileName) ?? { uploads: 0, downloads: 0 }
      e.downloads++
      map.set(d.fileName, e)
    })
    return [...map.entries()]
      .map(([name, stats]) => ({ name, ...stats, total: stats.uploads + stats.downloads }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 10)
  })

  return {
    summary,
    heatmapData,
    heatmapMax,
    activityFeed,
    companyRanking,
    fileTypeStats,
    purposeBreakdown,
    topFiles,
  }
}
