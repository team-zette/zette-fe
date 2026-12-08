/** 로그인 사용자 정보 조회 응답 */
export interface MeResponse {
  userId: number
  email: string
  name: string
  sessionExpiresAt: string
}
