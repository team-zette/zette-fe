import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ApiError } from '@/lib/api'
import { getMe, logout as logoutApi } from '@/lib/authApi'
import type { MeResponse } from '@/types/auth'
import { AuthContext } from './authContext'
import type { AuthStatus } from './authContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<MeResponse | null>(null)
  const [status, setStatus] = useState<AuthStatus>('loading')
  const [error, setError] = useState<string | null>(null)

  const requestId = useRef(0)

  /** 현재 로그인 사용자 정보 조회 */
  const refreshUser = useCallback(async () => {
    const id = ++requestId.current

    setStatus('loading')
    setError(null)

    try {
      const me = await getMe()

      if (id !== requestId.current) return

      setUser(me)
      setStatus('authenticated')
    } catch (err) {
      if (id !== requestId.current) return

      setUser(null)

      if (err instanceof ApiError && err.status === 401) {
        setStatus('unauthenticated')
        return
      }

      setStatus('error')
      setError('로그인 정보를 확인하지 못했어요. 다시 시도해 주세요.')
    }
  }, [])

  /** 최초 로그인 상태 확인 */
  useEffect(() => {
    void refreshUser()

    return () => {
      requestId.current += 1
    }
  }, [refreshUser])

  /** 로그아웃 및 인증 상태 초기화 */
  const logout = useCallback(async () => {
    try {
      await logoutApi()
    } catch (err) {
      // 이미 세션이 만료된 경우에도 로그아웃 상태로 처리
      if (!(err instanceof ApiError && err.status === 401)) {
        throw err
      }
    }

    requestId.current += 1

    setUser(null)
    setStatus('unauthenticated')
    setError(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        status,
        error,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
