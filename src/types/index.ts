export interface User {
  id: string
  name: string
  company: string
  department: string
  approved: boolean
  createdAt: string
}

export interface UploadHistory {
  id: string
  uploadedAt: string
  fileName: string
  fileSizeBytes: number
  uploaderId: string
  uploaderName: string
  uploaderCompany: string
}

export interface DownloadHistory {
  id: string
  downloadedAt: string
  fileName: string
  fileSizeBytes: number
  uploaderName: string
  uploaderCompany: string
  recipientName: string
  recipientCompany: string
  purpose: string
}

export type DownloadPurpose =
  | '업무 공유'
  | '외부 전달'
  | '백업'
  | '검토'
  | '계약'
  | '기타'

export interface FilterState {
  dateRange: [string, string] | null
  company: string | null
  uploaderName: string | null
  searchText: string
}

export interface DailyStats {
  date: string
  uploads: number
  downloads: number
}

export interface CompanyReceiveStats {
  company: string
  count: number
}

export interface TopUploader {
  uploaderName: string
  uploaderCompany: string
  count: number
}
