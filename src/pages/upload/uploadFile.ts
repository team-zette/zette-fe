import { ApiError } from '@/lib/api'

const MAX_FILE_SIZE = 25 * 1024 * 1024

export const ACCEPTED_EXTENSIONS = ['pdf', 'jpg', 'jpeg', 'png', 'hwp', 'docx']

const TYPE_MESSAGE = 'PDF, JPG, PNG, HWP, DOCX 파일만 올릴 수 있어요.'
const SIZE_MESSAGE = '25MB 이하 파일만 올릴 수 있어요.'
const COUNT_MESSAGE = '파일은 한 번에 하나만 올릴 수 있어요.'

export function getExtension(fileName: string) {
  return fileName.split('.').pop()?.toLowerCase() ?? ''
}

/** 올릴 수 없는 파일이면 안내 문구를, 괜찮으면 null을 돌려줘요. */
export function validateFiles(files: File[]): string | null {
  if (files.length > 1) return COUNT_MESSAGE
  const [file] = files
  if (!file) return null
  if (!ACCEPTED_EXTENSIONS.includes(getExtension(file.name))) return TYPE_MESSAGE
  if (file.size > MAX_FILE_SIZE) return SIZE_MESSAGE
  return null
}

/** POST /api/analysis-jobs 에러 코드별 안내 */
const UPLOAD_ERROR_MESSAGE: Record<string, string> = {
  FILE_REQUIRED: '올릴 파일을 골라 주세요.',
  MULTIPLE_FILES_NOT_ALLOWED: COUNT_MESSAGE,
  FILENAME_REQUIRED: '이름이 없는 파일은 올릴 수 없어요. 파일 이름을 바꾼 뒤 다시 올려 주세요.',
  FILE_TOO_LARGE: SIZE_MESSAGE,
  UNSUPPORTED_FILE_TYPE: TYPE_MESSAGE,
  UNAUTHENTICATED: '로그인이 필요해요. 로그인한 뒤 다시 올려 주세요.',
}

/** 업로드 실패 이유를 화면 문구로 바꿔요. */
export function getUploadErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return '파일을 올리지 못했어요. 인터넷 연결을 확인하고 다시 올려 주세요.'
  }
  if (error.code && UPLOAD_ERROR_MESSAGE[error.code]) return UPLOAD_ERROR_MESSAGE[error.code]
  if (error.status === 401) return UPLOAD_ERROR_MESSAGE.UNAUTHENTICATED
  if (error.status === 403) return '보안 확인에 실패했어요. 새로고침한 뒤 다시 올려 주세요.'
  if (error.status === 413) return SIZE_MESSAGE
  if (error.status === 415) return TYPE_MESSAGE
  return '파일을 올리지 못했어요. 잠시 뒤 다시 올려 주세요.'
}
