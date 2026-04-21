import type { User, UploadHistory, DownloadHistory } from '@/types'
import dayjs from 'dayjs'

const COMPANIES = ['삼성전자', 'LG화학', 'SK하이닉스', '현대모비스', 'KT', '포스코', 'GS칼텍스', 'CJ제일제당', '롯데케미칼', '두산에너빌리티']
const DEPARTMENTS = ['개발팀', '기획팀', '영업팀', '품질관리팀', '구매팀', '물류팀', '법무팀', '재무팀']
const PURPOSES = ['업무 공유', '외부 전달', '백업', '검토', '계약', '기타']

const FILE_NAMES = [
  '2024_Q4_실적보고서.pdf',
  '설계도면_rev2.dwg',
  '계약서_최종본.docx',
  '부품스펙_A형.xlsx',
  '품질검사결과.pdf',
  '기술협약서.pdf',
  '납품명세서_12월.xlsx',
  '프로세스매뉴얼_v3.pdf',
  '시험성적서_배치001.pdf',
  '원가분석표_2024.xlsx',
  '공정개선계획.pptx',
  '안전점검체크리스트.xlsx',
  'BOM_리스트_최신.xlsx',
  '영업계획서_2025.pptx',
  '환경규제대응방안.docx',
]

function randomFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function randomFileSize(): number {
  const sizes = [
    randomInt(50_000, 500_000),
    randomInt(500_000, 5_000_000),
    randomInt(5_000_000, 50_000_000),
  ]
  return randomFrom(sizes)
}

function isoDate(daysAgo: number, hour?: number): string {
  return dayjs()
    .subtract(daysAgo, 'day')
    .hour(hour ?? randomInt(8, 18))
    .minute(randomInt(0, 59))
    .second(randomInt(0, 59))
    .toISOString()
}

export const MOCK_USERS: User[] = Array.from({ length: 48 }, (_, i) => {
  const company = randomFrom(COMPANIES)
  return {
    id: `U${String(i + 1).padStart(3, '0')}`,
    name: `사용자${i + 1}`,
    company,
    department: randomFrom(DEPARTMENTS),
    approved: Math.random() > 0.18,
    createdAt: isoDate(randomInt(1, 180)),
  }
})

const UPLOADER_POOL = MOCK_USERS.filter((u) => u.approved).slice(0, 20)

export const MOCK_UPLOADS: UploadHistory[] = Array.from({ length: 180 }, (_, i) => {
  const uploader = randomFrom(UPLOADER_POOL)
  const daysAgo = randomInt(0, 29)
  return {
    id: `UP${String(i + 1).padStart(4, '0')}`,
    uploadedAt: isoDate(daysAgo),
    fileName: randomFrom(FILE_NAMES),
    fileSizeBytes: randomFileSize(),
    uploaderId: uploader.id,
    uploaderName: uploader.name,
    uploaderCompany: uploader.company,
  }
})

export const MOCK_DOWNLOADS: DownloadHistory[] = Array.from({ length: 260 }, (_, i) => {
  const uploader = randomFrom(UPLOADER_POOL)
  const recipient = randomFrom(MOCK_USERS.filter((u) => u.id !== uploader.id))
  const daysAgo = randomInt(0, 29)
  return {
    id: `DL${String(i + 1).padStart(4, '0')}`,
    downloadedAt: isoDate(daysAgo),
    fileName: randomFrom(FILE_NAMES),
    fileSizeBytes: randomFileSize(),
    uploaderName: uploader.name,
    uploaderCompany: uploader.company,
    recipientName: recipient.name,
    recipientCompany: recipient.company,
    purpose: randomFrom(PURPOSES),
  }
})
