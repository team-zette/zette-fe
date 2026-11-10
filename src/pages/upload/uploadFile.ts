const MAX_FILE_SIZE = 25 * 1024 * 1024

export const ACCEPTED_EXTENSIONS = ['pdf', 'jpg', 'jpeg', 'png', 'hwp', 'docx']

export function getExtension(fileName: string) {
  return fileName.split('.').pop()?.toLowerCase() ?? ''
}

/** 올릴 수 없는 파일이면 안내 문구를, 괜찮으면 null을 돌려줘요. */
export function validateFiles(files: File[]): string | null {
  if (files.length > 1) return '파일은 한 번에 하나만 올릴 수 있어요.'
  const [file] = files
  if (!file) return null
  if (!ACCEPTED_EXTENSIONS.includes(getExtension(file.name))) {
    return 'PDF, JPG, PNG, HWP, DOCX 파일만 올릴 수 있어요.'
  }
  if (file.size > MAX_FILE_SIZE) return '25MB 이하 파일만 올릴 수 있어요.'
  return null
}
