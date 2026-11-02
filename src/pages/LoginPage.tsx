import { Lock, RefreshCw } from 'lucide-react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui'

/** 기능 1.1 · Figma 「로그인 화면 v1」 */
export function LoginPage() {
  const navigate = useNavigate()

  // TODO: Google OAuth 연결. 실제 버튼은 Google 공식 로그인 버튼 가이드를 따라 교체해 주세요.
  const handleLogin = () => navigate('/upload')

  return (
    <div className="flex h-full min-h-[640px]">
      {/* 브랜드 영역 */}
      <section className="flex flex-1 flex-col gap-[18px] bg-ink px-16 py-14 text-on-dark">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden
            className="grid size-[34px] place-items-center rounded-[11px] bg-brand type-heading-17 text-surface"
          >
            제
          </span>
          <div>
            <p className="type-heading-20 leading-none">제때</p>
            <p className="mt-1 text-[10.5px] tracking-[0.08em] opacity-60">ZETTE</p>
          </div>
        </div>
        <h1 className="mt-[60px] type-display text-surface">
          공고문을,
          <br />
          <span className="text-review">제때</span> 할 일로.
        </h1>
        <p className="max-w-[420px] type-body-15">
          길고 복잡한 지원사업 공고를 올리면 신청 대상·기간·마감일·제출 서류를 찾아 체크리스트와
          일정으로 바꿔 드려요.
        </p>
      </section>

      {/* 로그인 영역 */}
      <section className="flex w-[520px] shrink-0 flex-col justify-center gap-6 bg-canvas px-[72px]">
        <div className="flex flex-col gap-1.5">
          <h2 className="type-heading-26">시작해 볼까요?</h2>
          <p className="type-body-14 text-ink-2">
            Google 계정으로 로그인하면 내 문서와 할 일을 어디서든 볼 수 있어요.
          </p>
        </div>

        <Button variant="outline" size="lg" className="w-full" onClick={handleLogin}>
          Google 계정으로 계속하기
        </Button>

        <ul className="flex flex-col gap-2.5 type-body-13 text-ink-2">
          <li className="flex items-start gap-2">
            <Lock aria-hidden className="mt-0.5 size-4 shrink-0" />
            올린 문서 원본은 분석이 끝나면 바로 삭제하고, 정리된 결과만 보관해요.
          </li>
          <li className="flex items-start gap-2">
            <RefreshCw aria-hidden className="mt-0.5 size-4 shrink-0" />
            로그인 상태는 8시간 동안 유지돼요.
          </li>
        </ul>

        <p className="type-caption text-ink-2">
          계속하면 서비스 이용약관과 개인정보 처리방침에 동의하게 돼요.
        </p>
      </section>
    </div>
  )
}
