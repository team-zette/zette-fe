export interface MeResponse {
  userId: number
  email: string | null
  name: string | null
  role: 'USER' | 'ADMIN'
  sessionExpiresAt: string
}
