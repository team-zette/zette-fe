import { AlertTriangle, Lock, RefreshCw } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { GoogleButton } from '@/components/ui'
import { startGoogleLogin } from '@/lib/authApi'
import { LoginIllustration } from '@/pages/login/LoginIllustration'

/**
 * 기능 1.1 · Figma 「로그인 화면 v1」
 *
 * /login                           일반 로그인
 * /login?reason=expired            세션 만료
 * /login?reason=failed             인증 실패
 * /login?error=GOOGLE_AUTH_FAILED   Google OAuth 인증 실패
 */
export function LoginPage() {
  const [searchParams] = useSearchParams()

  const reason = searchParams.get('reason')
  const error = searchParams.get('error')

  const isExpired = reason === 'expired'
  const isFailed = reason === 'failed' || error === 'GOOGLE_AUTH_FAILED'

  /** 백엔드 Google OAuth 로그인 시작 */
  const handleLogin = () => {
    startGoogleLogin()
  }

  return (
    <main className="min-h-screen w-full overflow-x-auto bg-canvas">
      <div className="flex min-h-screen min-w-[1280px]">
        {/* 왼쪽 브랜드 영역 */}
        <section className="flex min-h-[800px] min-w-[760px] flex-1 flex-col overflow-hidden bg-ink px-16 py-14 text-on-dark">
          {/* 로고 묶음 */}
          <div className="flex items-center gap-2.5 px-2 pb-4.5">
            <span
              aria-hidden="true"
              className="grid size-8.5 shrink-0 place-items-center rounded-[11px] bg-brand type-heading-17 text-surface"
            >
              제
            </span>

            <div className="flex flex-col gap-1.25">
              <p className="type-heading-20">제때</p>
              <p className="type-caption opacity-60">ZETTE</p>
            </div>
          </div>

          {/* 메인 문구 */}
          <div className="mt-24 flex flex-col gap-4.5">
            <h1 className="type-display text-surface">
              공고문을,
              <br />
              <span className="text-review">제때</span> 할 일로.
            </h1>

            <p className="max-w-[420px] type-body-15">
              길고 복잡한 지원사업 공고를 올리면 신청 대상·기간·마감일·제출 서류를 찾아 체크리스트와
              일정으로 바꿔 드려요.
            </p>
          </div>

          {/* 하단 일러스트 */}
          <div className="mt-auto w-full">
            <LoginIllustration />
          </div>
        </section>

        {/* 오른쪽 로그인 영역 */}
        <section className="flex min-h-[800px] w-[520px] shrink-0 flex-col justify-center bg-canvas px-18">
          <div className="flex w-full flex-col gap-6">
            {/* 세션 만료 */}
            {isExpired && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg bg-review-soft px-3 py-3.5 text-review-ink"
              >
                <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                <p className="type-body-13">
                  로그인한 지 8시간이 지나 다시 로그인이 필요해요. 하던 작업은 저장돼 있어요.
                </p>
              </div>
            )}

            {/* 인증 실패 */}
            {isFailed && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg bg-error-soft px-3 py-3.5 text-error"
              >
                <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                <p className="type-body-13">
                  Google 로그인이 취소됐거나 완료되지 않았어요. 다시 시도해 주세요.
                </p>
              </div>
            )}

            {/* 제목 묶음 (간격 6) */}
            <div className="flex flex-col gap-1.5">
              <h2 className="type-heading-26 text-ink">시작해 볼까요?</h2>

              <p className="type-body-14 text-ink-2">
                Google 계정으로 로그인하면 내 문서와 할 일을 어디서든 볼 수 있어요.
              </p>
            </div>

            {/* 로그인 버튼 */}
            {/* 만료 · 실패 상황은 위 알림이 설명하고, 버튼 문구는 Google 허용 문구로 고정해요. */}
            <GoogleButton fullWidth onClick={handleLogin}>
              Google 계정으로 로그인
            </GoogleButton>

            {/* 안내 문구 */}
            <ul className="flex flex-col gap-2.5 type-body-13 text-ink-2">
              <li className="flex items-start gap-2">
                <Lock aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                <span>올린 문서 원본은 분석이 끝나면 바로 삭제하고, 정리된 결과만 보관해요.</span>
              </li>

              <li className="flex items-start gap-2">
                <RefreshCw aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                <span>로그인 상태는 8시간 동안 유지돼요.</span>
              </li>
            </ul>

            {/* 약관 안내 */}
            <p className="type-caption text-ink-2">
              계속하면 서비스 이용약관과 개인정보 처리방침에 동의하게 돼요.
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}
