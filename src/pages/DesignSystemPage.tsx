import { useState, type ReactNode } from 'react'
import {
  AIBubble,
  Badge,
  Button,
  Card,
  Checkbox,
  FilterChip,
  Input,
  ProgressBar,
  type BadgeTone,
  type ButtonSize,
  type ButtonVariant,
} from '@/components/ui'
import { formatDDay, formatDate, formatDateTime, formatPeriod } from '@/lib/format'

/**
 * /design-system — Figma '디자인 시스템' 페이지와 나란히 놓고 비교하는 견본 화면.
 * 토큰이나 컴포넌트를 바꾸면 여기서 먼저 확인해 주세요.
 */

const colors: { name: string; figma: string; className: string }[] = [
  { name: 'canvas', figma: 'bg/default', className: 'bg-canvas' },
  { name: 'surface', figma: 'bg/card', className: 'bg-surface' },
  { name: 'surface-soft', figma: 'bg/soft', className: 'bg-surface-soft' },
  { name: 'ink', figma: 'text/primary', className: 'bg-ink' },
  { name: 'ink-2', figma: 'text/secondary', className: 'bg-ink-2' },
  { name: 'ink-3', figma: 'text/tertiary', className: 'bg-ink-3' },
  { name: 'line', figma: 'border/default', className: 'bg-line' },
  { name: 'line-strong', figma: 'border/strong', className: 'bg-line-strong' },
  { name: 'brand', figma: 'brand/teal', className: 'bg-brand' },
  { name: 'brand-dark', figma: 'brand/teal-dark', className: 'bg-brand-dark' },
  { name: 'brand-soft', figma: 'brand/teal-soft', className: 'bg-brand-soft' },
  { name: 'review', figma: 'status/review', className: 'bg-review' },
  { name: 'review-soft', figma: 'status/review-soft', className: 'bg-review-soft' },
  { name: 'reconfirm-soft', figma: 'status/reconfirm-soft', className: 'bg-reconfirm-soft' },
  { name: 'error', figma: 'status/error', className: 'bg-error' },
  { name: 'error-soft', figma: 'status/error-soft', className: 'bg-error-soft' },
  { name: 'excluded', figma: 'status/excluded', className: 'bg-excluded' },
  { name: 'chart-fail', figma: 'chart/fail', className: 'bg-chart-fail' },
]

const typeStyles: { className: string; figma: string; sample: string }[] = [
  { className: 'type-display', figma: 'display/48', sample: '공고문을, 제때 할 일로.' },
  { className: 'type-heading-26', figma: 'heading/26', sample: '공고를 이렇게 읽었어요' },
  { className: 'type-heading-20', figma: 'heading/20', sample: '근거 확인' },
  { className: 'type-heading-17', figma: 'heading/17', sample: '신청 대상·조건' },
  { className: 'type-button-md', figma: 'button/md', sample: '확정하기' },
  { className: 'type-button-sm', figma: 'button/sm', sample: '취소' },
  { className: 'type-body-15', figma: 'body/15', sample: '○○시 거주 만 19~39세 무주택 청년' },
  { className: 'type-body-14', figma: 'body/14', sample: '항목 13개를 찾았어요.' },
  { className: 'type-body-13', figma: 'body/13', sample: '확정하지 않은 항목은 들어가지 않아요.' },
  { className: 'type-caption', figma: 'caption/12', sample: '원문 p.1 · 2. 지원대상' },
  { className: 'type-mono', figma: 'mono/12', sample: 'U-10482' },
]

const variants: ButtonVariant[] = ['primary', 'brand', 'outline', 'danger']
const sizes: ButtonSize[] = ['sm', 'md', 'lg']
const tones: BadgeTone[] = ['confirmed', 'review', 'reconfirm', 'excluded', 'failed']

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="type-heading-20">{title}</h2>
      {children}
    </section>
  )
}

export function DesignSystemPage() {
  const [checked, setChecked] = useState(true)
  const [filter, setFilter] = useState('전체 13')
  const sampleNow = '2026-09-30T10:00:00+09:00'

  return (
    <div className="mx-auto flex max-w-[960px] flex-col gap-10 px-7 py-10">
      <header>
        <p className="type-caption text-ink-2">제때 · Design System</p>
        <h1 className="mt-1 type-heading-26">디자인 시스템 견본</h1>
        <p className="mt-2 type-body-14 text-ink-2">
          Figma 「디자인 시스템」 페이지와 같은 값이어야 해요. 다르면 README의 토큰 표를 기준으로
          맞춰 주세요.
        </p>
      </header>

      <Section title="색상">
        <div className="grid grid-cols-3 gap-3">
          {colors.map((c) => (
            <div key={c.name} className="flex items-center gap-3 rounded-lg bg-surface p-2.5">
              <span className={`size-9 shrink-0 rounded-md border border-line ${c.className}`} />
              <div className="min-w-0">
                <p className="type-body-13">{c.name}</p>
                <p className="type-caption text-ink-2">{c.figma}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="글자">
        <Card className="flex flex-col gap-3">
          {typeStyles.map((t) => (
            <div key={t.className} className="flex items-baseline gap-4">
              <span className="w-28 shrink-0 type-caption text-ink-2">{t.figma}</span>
              <span className={t.className}>{t.sample}</span>
            </div>
          ))}
        </Card>
      </Section>

      <Section title="버튼">
        <Card className="flex flex-col gap-3">
          {variants.map((v) => (
            <div key={v} className="flex items-center gap-3">
              <span className="w-20 type-caption text-ink-2">{v}</span>
              {sizes.map((s) => (
                <Button key={s} variant={v} size={s}>
                  확정하기
                </Button>
              ))}
              <Button variant={v} disabled>
                비활성
              </Button>
            </div>
          ))}
        </Card>
      </Section>

      <Section title="배지 · 필터 칩 · 체크박스">
        <Card className="flex flex-col gap-4">
          <div className="flex gap-2">
            {tones.map((t) => (
              <Badge key={t} tone={t} />
            ))}
          </div>
          <div className="flex gap-1.5">
            {['전체 13', '검토 필요 2', '재확정 필요 1', '확정 9', '제외 1'].map((label) => (
              <FilterChip
                key={label}
                selected={filter === label}
                onClick={() => setFilter(label)}
                className="border border-line"
              >
                {label}
              </FilterChip>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <Checkbox checked={checked} onCheckedChange={setChecked} label="주민등록등본 발급" />
            <span className={checked ? 'text-ink-3 line-through' : ''}>주민등록등본 발급</span>
          </div>
        </Card>
      </Section>

      <Section title="입력창">
        <Card className="grid grid-cols-2 gap-3">
          <Input placeholder="값을 입력하세요" />
          <Input defaultValue="공고일(9.21) 기준 만 19~39세" autoFocus />
          <Input defaultValue="잘못된 값" error />
          <Input defaultValue="○○시 거주 만 19~39세 무주택 청년" readOnly />
        </Card>
      </Section>

      <Section title="말풍선 · 진행률 · 카드">
        <AIBubble>
          항목 13개를 찾았어요. <strong>확정한 항목만</strong> 체크리스트와 일정에 들어가요.
        </AIBubble>
        <Card className="flex flex-col gap-2">
          <ProgressBar value={64} label="업로드 진행률" />
          <ProgressBar value={100} label="완료" />
        </Card>
        <div className="grid grid-cols-3 gap-3">
          <Card>기본 카드</Card>
          <Card tone="soft">
            <mark>공고일 현재</mark> ○○시에 주민등록을 둔 <mark>만 19세~39세</mark> 무주택 청년
          </Card>
          <Card tone="emphasis" className="text-review-ink">
            왜 검토가 필요한가요?
          </Card>
        </div>
      </Section>

      <Section title="날짜 표기 (문구 규칙 2번)">
        <Card className="grid grid-cols-2 gap-2 type-body-14">
          <span className="text-ink-2">formatDate</span>
          <span>{formatDate('2026-10-16T18:00:00+09:00', sampleNow)}</span>
          <span className="text-ink-2">formatDateTime</span>
          <span>{formatDateTime('2026-10-16T18:00:00+09:00', sampleNow)}</span>
          <span className="text-ink-2">formatPeriod</span>
          <span>
            {formatPeriod('2026-10-05T09:00:00+09:00', '2026-10-16T18:00:00+09:00', sampleNow)}
          </span>
          <span className="text-ink-2">formatDDay</span>
          <span>{formatDDay('2026-10-16T18:00:00+09:00', sampleNow)}</span>
          <span className="text-ink-2">다른 해</span>
          <span>{formatDate('2027-01-05T09:00:00+09:00', sampleNow)}</span>
        </Card>
      </Section>
    </div>
  )
}
