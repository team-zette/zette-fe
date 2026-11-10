# 제때 (Zette) — 프론트엔드

공고문을 올리면 신청 대상·기간·마감일·제출 서류를 찾아 체크리스트와 일정으로 바꿔 주는 서비스의 웹 화면이에요.

- React 19 + Vite + TypeScript
- Tailwind CSS v4 (Figma 디자인 토큰을 그대로 옮김)
- React Router v7
- 아이콘: lucide-react (Figma와 같은 Lucide 세트)
- 배포: AWS Amplify Hosting

---

## 시작하기

**필요한 것:** Node.js 20.19 이상 (`node -v`로 확인)

```bash
npm install          # 처음 한 번 — package-lock.json 이 생기면 함께 커밋해 주세요
cp .env.example .env.local
npm run dev          # http://localhost:5173
```

| 명령 | 하는 일 |
|---|---|
| `npm run dev` | 개발 서버 실행 |
| `npm run build` | 타입 검사 + 배포용 빌드 (`dist/`) |
| `npm run preview` | 빌드 결과 미리 보기 |
| `npm run lint` | 코드 규칙 검사 |
| `npm run format` | 코드 모양 자동 정리 (Tailwind 클래스 순서 포함) |

**먼저 볼 화면:** `http://localhost:5173/design-system` — Figma 「디자인 시스템」 페이지와 같은 견본이에요. 색·글자·컴포넌트가 Figma와 같은지 여기서 확인해요.

---

## 폴더 구조

```
src/
├ components/
│  ├ ui/          디자인 시스템 컴포넌트 (Figma 컴포넌트와 1:1)
│  └ layout/      사이드바, 공통 틀, 제목 줄
├ pages/          화면 하나 = 파일 하나 (기능명세서 ID를 주석에 표기)
│  └ admin/       관리자 화면
├ lib/
│  ├ api.ts       백엔드 호출 도우미
│  ├ format.ts    날짜·숫자 표기 (문구 규칙 2·3·8번)
│  └ cn.ts        className 합치기
├ types/
│  └ analysis.ts  AI ↔ 서버 데이터 형식 (⚠️ 초안, 합의 필요)
└ styles/
   └ index.css    디자인 토큰 (@theme) + 글자 스타일
```

## 화면 주소

| 주소 | 기능 ID | Figma 프레임 | 상태 |
|---|---|---|---|
| `/login` | 1.1 | 로그인 화면 v1 | 화면 틀 완성 |
| `/upload` | 2.1 | 업로드 화면 v1 | 자리만 |
| `/upload/:id/analyzing` | 2.2 | 분석 진행·실패 화면 v1 | 자리만 |
| `/documents/:id/review` | 3.1·3.2 | 검토 화면 v1 | 자리만 |
| `/checklists` | 4.1 | 체크리스트 화면 v1 | 자리만 |
| `/schedule` | 4.2·4.3 | 참고용 (옛 시안) | 캘린더 연동 방식 결정 후 |
| `/admin/members` | 5.1 | 참고용 (옛 시안) | 자리만 |
| `/admin/stats` | 5.2 | 참고용 (옛 시안) | 자리만 |
| `/documents` | — | 없음 | 자리만 |

---

## 디자인 토큰 (Figma ↔ 코드)

Figma 스타일 이름을 클래스로 쓰면 `bg-bg-default`처럼 어색해져서, 코드에서는 짧은 이름을 써요. **Tailwind 기본 색(`red-500` 등)은 꺼 두었어요.** 아래 색만 쓸 수 있어요.

### 색상

| Figma | 코드 이름 | 예시 클래스 |
|---|---|---|
| bg/default | `canvas` | `bg-canvas` |
| bg/card | `surface` | `bg-surface` |
| bg/soft | `surface-soft` | `bg-surface-soft` |
| bg/sidebar-raised | `sidebar-raised` | `bg-sidebar-raised` |
| text/primary | `ink` | `text-ink`, 사이드바 `bg-ink` |
| text/secondary | `ink-2` | `text-ink-2` |
| text/tertiary | `ink-3` | `placeholder:text-ink-3` (안내 문구·비활성에만) |
| text/disabled | `ink-disabled` | `text-ink-disabled` |
| text/on-dark | `on-dark` | `text-on-dark` |
| text/on-accent | `on-accent` | `text-on-accent` |
| border/default | `line` | `border-line` |
| border/strong | `line-strong` | `border-line-strong` |
| brand/teal | `brand` | `bg-brand` |
| brand/teal-dark | `brand-dark` | `text-brand-dark` |
| brand/teal-soft | `brand-soft` | `bg-brand-soft` |
| status/review | `review` | `bg-review` |
| status/review-soft | `review-soft` | `bg-review-soft` |
| status/review-text | `review-ink` | `text-review-ink` |
| status/reconfirm-soft | `reconfirm-soft` | `bg-reconfirm-soft` |
| status/reconfirm-text | `reconfirm-ink` | `text-reconfirm-ink` |
| status/error | `error` | `text-error` |
| status/error-soft | `error-soft` | `bg-error-soft` |
| status/excluded | `excluded` | `bg-excluded` |
| state/primary-hover | `hover-primary` | `hover:bg-hover-primary` |
| state/danger-hover | `hover-danger` | `hover:bg-hover-danger` |
| chart/fail | `chart-fail` | `bg-chart-fail` |
| overlay/dim | `overlay-dim` | `bg-overlay-dim` |
| highlight/evidence | `highlight` | `<mark>` 에 자동 적용 |

### 글자

| Figma | 클래스 |
|---|---|
| display/48 | `type-display` |
| heading/26 · 20 · 17 | `type-heading-26` · `type-heading-20` · `type-heading-17` |
| button/md · sm | `type-button-md` · `type-button-sm` |
| body/15 · 14 · 13 | `type-body-15` · `type-body-14` · `type-body-13` |
| caption/12 | `type-caption` |
| mono/12 | `type-mono` |

### 간격 · 모서리 · 그림자

| Figma | 코드 |
|---|---|
| space/4 · 8 · 12 · 16 · 24 · 32 | Tailwind 기본 4px 단위: `1` · `2` · `3` · `4` · `6` · `8` (예: `gap-4` = 16px) |
| radius/sm · md · lg · xl · 2xl · full | `rounded-sm` · `rounded-md` · `rounded-lg` · `rounded-xl` · `rounded-2xl` · `rounded-full` |
| shadow/sm · md · lg | `shadow-sm` · `shadow-md` · `shadow-lg` (카드에는 쓰지 않아요) |

### 레이아웃 규칙

- 사이드바 W 216 고정
- 본문 패딩 위아래 22 · 좌우 28 (`px-7 py-[22px]`), 본문 요소 간격 16 (`gap-4`)
- 섹션 제목 ↔ 내용 6 (`gap-1.5`), 행 묶음 안 행 사이 1px 구분선

### 컴포넌트 (Figma ↔ 코드)

| Figma | 코드 | 비고 |
|---|---|---|
| Button | `<Button variant size>` | 기본=`primary`, 브랜드=`brand`, 테두리=`outline`, 위험=`danger` / S·M·L=`sm`·`md`·`lg` |
| Badge | `<Badge tone>` | `confirmed` `review` `reconfirm` `excluded` `failed` |
| Checkbox | `<Checkbox checked onCheckedChange>` | |
| Input | `<Input error readOnly>` | 포커스는 자동 |
| Filter Chip | `<FilterChip selected>` | |
| AI Bubble | `<AIBubble>` | 강조는 `<strong>` |
| Progress Bar | `<ProgressBar value={64}>` | 0–100 |
| 카드 규칙 | `<Card tone>` | `default` `soft` `emphasis` |
| Progress Ring, Evidence Card, Checklist Row, Review Row, Step Row, Error Card | — | 해당 화면 만들 때 추가 예정 |

---

## 작성 규칙

- **문구:** 프로젝트 문서 `design/zette-writing-rules.md`를 따라요. 해요체, 버튼은 동작 그대로.
- **날짜·숫자:** 문자열을 직접 만들지 말고 `src/lib/format.ts` 함수를 써요.
  ```ts
  formatDateTime(item.date.end) // '10.16(금) 18:00'
  formatDDay(deadline)          // 'D-16'
  ```
- **기호:** `›` 는 Gowun Dodum 글꼴에 없어서 깨져요. 경로에는 `>` 를 써요.
- **색·크기 값 직접 쓰기 금지:** `#0D7F6C`, `text-[15px]` 대신 토큰 클래스를 써요. 꼭 필요하면 `index.css`에 토큰을 먼저 추가해요.
- **import 경로:** `@/` 는 `src/` 를 뜻해요. `import { Button } from '@/components/ui'`

## 협업 규칙

커밋·브랜치·이슈·PR·네이밍 규칙은 **[CONTRIBUTING.md](./CONTRIBUTING.md)** 에 있어요.

- 작업 브랜치는 `develop`에서 만들고, PR도 `develop`으로 보내요. (`main`은 배포용)
- 브랜치: `feat/login-12` · 커밋: `feat: 로그인 페이지 구현 (#12)`
- 이슈·PR을 새로 만들면 템플릿이 자동으로 채워져요. (`.github/`)

---

## 배포 (AWS Amplify Hosting)

1. Amplify 콘솔 → **새 앱 → GitHub** → `team-zette/zette-fe` 의 `main` 연결
2. 빌드 설정은 저장소의 `amplify.yml`을 자동으로 읽어요.
3. **환경 변수**에 `VITE_API_BASE_URL` 추가
4. **다시 쓰기 및 리디렉션**에 아래 규칙을 추가해요. (새로고침해도 화면이 404가 나지 않게)

   | 소스 주소 | 대상 주소 | 유형 |
   |---|---|---|
   | `</^[^.]+$\|\.(?!(css\|gif\|ico\|jpg\|js\|png\|txt\|svg\|woff\|woff2\|ttf\|map\|json\|webp)$)([^.]+$)/>` | `/index.html` | 200 (다시 쓰기) |

---

## 다음에 할 일

- [ ] 팀원 모두 `npm install` → `npm run dev` → `/design-system` 확인
- [ ] `package-lock.json` 커밋
- [ ] `src/types/analysis.ts` 를 AI·백엔드 담당과 합의해서 확정
- [ ] Google 로그인 연결 + 로그인하지 않으면 `/login` 으로 보내기
- [ ] 화면 구현 순서 제안: 업로드 → 분석 진행 → 검토 → 체크리스트 → 로그인 연결
