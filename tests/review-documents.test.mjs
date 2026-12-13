import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import test from 'node:test'
import { build } from 'esbuild'

const { outputFiles } = await build({
  stdin: {
    resolveDir: process.cwd(),
    contents: `
      export { groupReviewDocuments, getDocumentDetails } from './src/pages/review/reviewDocuments'
      export { getReviewExplanation, getHighlights, getReviewDisplayValue, getEligibilityDetails } from './src/pages/review/reviewItems'
      export { ReviewItemList } from './src/pages/review/ReviewItemList'
      export { ReviewSummary } from './src/pages/review/ReviewSummary'
      export { createElement } from 'react'
      export { renderToStaticMarkup } from 'react-dom/server'
    `,
  },
  tsconfig: 'tsconfig.app.json',
  define: { 'import.meta.env.VITE_API_BASE_URL': '""', 'import.meta.env.BASE_URL': '"/"' },
  loader: { '.svg': 'dataurl' },
  platform: 'node', bundle: true, format: 'cjs', write: false,
})
const bundled = { exports: {} }
new Function('require', 'module', 'exports', outputFiles[0].text)(
  createRequire(import.meta.url), bundled, bundled.exports,
)
const { groupReviewDocuments, getDocumentDetails, getReviewExplanation, getHighlights, getReviewDisplayValue, getEligibilityDetails,
  ReviewItemList, ReviewSummary, createElement, renderToStaticMarkup } = bundled.exports

function doc(itemId, overrides = {}) {
  return {
    itemId, field: 'requiredDocuments', itemStatus: 'PRESENT', confirmationStatus: 'UNCONFIRMED',
    sourceValue: `서류 ${itemId}`, evidenceQuote: `서류 ${itemId} 제출 안내`, editedValue: null,
    excluded: false, reviewRequired: false, reviewReasons: [], reviewNote: null,
    normalizedValue: {
      name: `서류 ${itemId}`, requiredness: 'conditional', condition: '온라인 신청자 대상',
      alternativeGroupId: 'G', alternativeSetOperator: 'any_of',
      alternativeBundleId: 'B1', bundleOperator: 'all_of',
      alternativeClauseId: 'C1', clauseOperator: 'all_of', ...overrides,
    },
  }
}

const fixture = () => [
  doc(1), { ...doc(2), reviewRequired: true },
  doc(3, { alternativeClauseId: 'C2', clauseOperator: 'any_of' }),
  doc(4, { alternativeClauseId: 'C2', clauseOperator: 'any_of' }),
  doc(5, { alternativeBundleId: 'B2', alternativeClauseId: 'C3' }),
]

test('서류 형식은 중복 없이 택일로 표시하고 편집된 값의 우선순위를 유지한다', () => {
  const item = doc(1, { acceptedFormats: ['hwp', 'PDF', 'pdf', ' ', null] })
  assert.equal(getDocumentDetails(item).formats, 'HWP 또는 PDF')
  assert.equal(getDocumentDetails(doc(2)).formats, undefined)
  assert.equal(getDocumentDetails({
    ...item, editedValue: { text: '수정한 서류명', normalizedValue: { name: '서류', acceptedFormats: ['pdf'] } },
  }).formats, 'PDF')
})

function renderSummary(items) {
  return renderToStaticMarkup(createElement(ReviewSummary, {
    items, onOpenField() {}, onOpenNeedsReview() {},
  }))
}

test('shows an equal deadline value without removing individual items and surfaces a separate unresolved period', () => {
  const deadline = { ...doc(20), field: 'finalDeadlines', normalizedValue: {
    dateType: 'exact_datetime', startIso: '2026-11-13T18:00:00+09:00',
    endIso: '2026-11-13T18:00:00+09:00', timezone: 'Asia/Seoul',
  } }
  const duplicate = { ...deadline, itemId: 21, sourceLocation: { page: 2 } }
  const period = { ...doc(22), field: 'periods', normalizedValue: {
    dateType: 'date_range', startIso: '2026-10-14T09:00:00+09:00', endIso: '2026-11-13T18:00:00+09:00',
  } }
  const unresolved = { ...doc(23), field: 'periods', normalizedValue: { dateType: 'ambiguous' }, reviewRequired: true }
  const items = [deadline, duplicate, period, unresolved]
  const before = structuredClone(items)
  const html = renderSummary(items)
  assert.match(html, /18:00까지/)
  assert.match(html, /관련 항목 2개/)
  assert.match(html, /09:00/)
  assert.match(html, /미확정 기간 1개 · 별도 일정인지/)
  assert.match(html, /검토 필요/)
  assert.deepEqual(items, before)
  duplicate.editedValue = { text: '수정', normalizedValue: { ...deadline.normalizedValue, timezone: 'UTC' } }
  assert.doesNotMatch(renderSummary(items), /같은 마감일 · 관련 항목/)
})

test('shows a verified online path, retains multiple distinct methods and removes only a numbering prefix', () => {
  const method = (id, endpoint, channel = 'online') => ({ ...doc(id), field: 'applicationMethods',
    sourceValue: `7.1. ${endpoint}`, evidenceQuote: endpoint, normalizedValue: { channel, endpoint, actor: '신청자' } })
  const main = method(30, '주최 기관 홈페이지')
  const path = method(31, '주최 기관 홈페이지 > 참여 메뉴')
  assert.match(renderSummary([main, path]), /온라인 신청 · 주최 기관 홈페이지 → 참여 메뉴/)
  assert.match(renderSummary([main, path]), /전체 방법 2개 보기/)
  assert.doesNotMatch(renderSummary([main, { ...path, normalizedValue: { ...path.normalizedValue, channel: 'postal' } }]), /온라인 신청 · /)
  assert.doesNotMatch(renderSummary([main]), /7\.1\./)
})

function eligibility(source, normalized, overrides = {}) {
  return { ...doc(11), field: 'eligibilityConditions', sourceValue: source, evidenceQuote: source,
    normalizedValue: { exceptions: [], ...normalized }, ...overrides }
}

test('renders unfamiliar attributes on different notice types without changing IDs or review data', () => {
  const examples = [
    ['지원자는 현장 안전교육 이수자', '지원자', '현장 안전교육 이력', '현장 안전교육 이수'],
    ['참가자는 주말 운영 담당자', '참가자', '운영 역할', '주말 운영 담당자'],
    ['신청 기업은 공동장비 사용 승인 대상', '신청 기업', '공동장비 승인 요건', '공동장비 사용 승인 대상'],
    ['1.1. 국내 대학교 중 4년제 학과에 소속된 대한민국 국적의 학부생', '학부생', '국적', '대한민국'],
  ]
  for (const [source, subject, attribute, value] of examples) {
    const item = eligibility(source, { subject, attribute, value, comparator: 'equals' },
      { confirmationStatus: 'CONFIRMED' })
    const before = structuredClone(item)
    assert.equal(getEligibilityDetails(item).title, attribute)
    assert.ok(getReviewDisplayValue(item).startsWith(value))
    assert.ok(renderSummary([item]).includes(attribute))
    assert.deepEqual(item, before)
  }
})

test('keeps numeric context and falls back for incomplete comparisons, logic and edits', () => {
  const source = '학부생은 2026년 기준 평점 3.5점 이상(4.5점 만점), 교환학생 예외'
  const item = eligibility(source, {
    subject: '학부생', attribute: '학업 기준', comparator: 'at_least', value: '3.5',
    unit: '점', condition: '2026년 기준 평점 3.5점 이상(4.5점 만점)',
    exceptions: ['교환학생 예외'],
  })
  assert.match(getReviewDisplayValue(item), /3.5 점 이상[\s\S]*2026년 기준[\s\S]*4.5점 만점[\s\S]*교환학생 예외/)
  assert.equal(getReviewDisplayValue({ ...item, normalizedValue: { ...item.normalizedValue, condition: null } }), source)
  assert.equal(getReviewDisplayValue({ ...item, reviewRequired: true }), source)
  assert.equal(getReviewDisplayValue({ ...item, editedValue: { text: '내가 수정한 자격', normalizedValue: null } }), '내가 수정한 자격')
  const alternatives = eligibility('참가자는 온라인 또는 방문 교육 이수', {
    subject: '참가자', attribute: '이수 방식', comparator: 'equals', value: '온라인',
  })
  assert.equal(getReviewDisplayValue(alternatives), alternatives.sourceValue)
  assert.equal(getReviewDisplayValue({ ...alternatives, evidenceQuote: null }), alternatives.sourceValue)
})

test('keeps the attribute above a complete source fallback without requiring the shared subject', () => {
  const item = eligibility('2027년 3월 기준 2학년 진학 예정', {
    subject: '학부생', attribute: '진학 시점', comparator: 'equals', value: '2학년',
  })
  assert.deepEqual(getEligibilityDetails(item), { title: '진학 시점', detail: item.sourceValue })
  const complete = { ...item, normalizedValue: { ...item.normalizedValue, value: item.sourceValue } }
  assert.equal(getEligibilityDetails(complete).detail, item.sourceValue)
  const simple = eligibility('주말 현장 교육 이수자', {
    subject: '신청자', attribute: '현장 교육 이력', comparator: 'equals', value: '주말 현장 교육 이수',
  })
  assert.equal(getEligibilityDetails(simple).detail, '주말 현장 교육 이수')
})

test('displays a grounded action independently and retains the evidence, edit and review state', () => {
  const item = { ...doc(12), field: 'requiredActions', reviewRequired: true,
    sourceValue: '에서, 신청서를 작성하여 제출', evidenceQuote: '에서, 신청서를 작성하여 제출',
    normalizedValue: { action: '신청서를 작성하여 제출' } }
  assert.equal(getReviewDisplayValue(item), '신청서를 작성하여 제출')
  assert.equal(item.evidenceQuote, '에서, 신청서를 작성하여 제출')
  assert.equal(item.reviewRequired, true)
  assert.equal(getReviewDisplayValue({ ...item, editedValue: { text: '내 수정', normalizedValue: null } }), '내 수정')
  assert.equal(getReviewDisplayValue({ ...item, normalizedValue: { action: '임의 행동' } }), item.sourceValue)
})

test('summarizes document names while keeping counts and review cues for items outside the preview', () => {
  const items = fixture()
  items[0].editedValue = { text: '수정한 서류명', normalizedValue: null }
  items[0].confirmationStatus = 'CONFIRMED'
  items[1].confirmationStatus = 'CONFIRMED'
  items[3].excluded = true
  items[4].reviewRequired = true
  items[4].reviewReasons = ['exception_complex']
  items[4].normalizedValue.recencyRequirement = '발급 3개월 이내'
  items.push({ ...doc(6), itemStatus: 'NOT_FOUND', normalizedValue: null, sourceValue: null })
  const before = structuredClone(items)
  const html = renderSummary(items)
  assert.match(html, /수정한 서류명/)
  assert.match(html, /전체 서류 4개 보기/)
  assert.match(html, /추가 제출 조건이 있습니다/)
  assert.match(html, /나에게 적용되는 예외/)
  assert.match(html, /검토 필요 1개/)
  assert.doesNotMatch(html, /서류 [145]<|온라인 신청자 대상|발급 3개월 이내|any_of/)
  assert.deepEqual(items, before)
})

test('keeps a representative condition intact and distinguishes missing data and uncertain dates', () => {
  const condition = '신청 대상 조건이지만 일부 신청자에게는 예외가 적용됩니다. '.repeat(8)
  const items = [
    { ...doc(1), field: 'eligibilityConditions', sourceValue: condition },
    { ...doc(2), field: 'eligibilityConditions', confirmationStatus: 'NEEDS_RECONFIRM' },
    { ...doc(3), field: 'finalDeadlines', normalizedValue: null },
    { ...doc(4), itemStatus: 'NOT_FOUND', normalizedValue: null, sourceValue: null },
  ]
  const html = renderSummary(items)
  assert.match(html, /전체 문장 읽기/)
  assert.ok(html.includes(condition))
  assert.match(html, /전체 조건 2개 보기/)
  assert.match(html, /적용 조건과 예외/)
  assert.match(html, /검토 필요 1개/)
  assert.match(html, /마감일 미확정/)
  assert.match(html, /문서에서 해당 정보를 찾지 못했습니다/)
  assert.doesNotMatch(html, /전체 서류 1개 보기/)
})

test('keeps the three AND/OR levels and hoists only identical conditions', () => {
  const items = fixture()
  const before = structuredClone(items)
  const [{ group }] = groupReviewDocuments(items, items)
  assert.equal(group.operator, 'any_of')
  assert.equal(group.bundles[0].operator, 'all_of')
  assert.deepEqual(group.bundles[0].clauses.map((c) => [c.operator, c.items.map((i) => i.itemId)]),
    [['all_of', [1, 2]], ['any_of', [3, 4]]])
  assert.equal(group.commonCondition, '온라인 신청자 대상')
  assert.deepEqual([group.count, group.reviewCount], [5, 1])
  assert.deepEqual(items, before)
  items[4].normalizedValue.condition = '우편 접수자 제외'
  assert.equal(groupReviewDocuments(items, items)[0].group.commonCondition, undefined)
  assert.equal(getDocumentDetails(items[4]).condition, '우편 접수자 제외')
})

test('falls back to individual rows for filtering, broken relationships and unstructured edits', () => {
  const items = fixture()
  assert.deepEqual(groupReviewDocuments([items[1]], items), [{ item: items[1], legacy: true }])
  items[0].normalizedValue.bundleOperator = 'any_of'
  assert.ok(groupReviewDocuments(items, items).every((entry) => entry.legacy))
  const edited = fixture()
  edited[0].editedValue = { text: '직접 바꾼 서류', normalizedValue: null }
  assert.equal(getDocumentDetails(edited[0]), undefined)
  assert.ok(groupReviewDocuments(edited, edited).every((entry) => entry.legacy))
  edited[0].editedValue.normalizedValue = { ...edited[0].normalizedValue, condition: '예외 조항 확인' }
  assert.equal(getDocumentDetails(edited[0]).name, '직접 바꾼 서류')
  assert.equal(getDocumentDetails(edited[0]).condition, '예외 조항 확인')
  assert.deepEqual(getHighlights(edited[0]), ['서류 1'])
})

test('renders compact groups initially open for review and keeps individual controls', () => {
  const standalone = { alternativeGroupId: null, alternativeSetOperator: null, alternativeBundleId: null,
    bundleOperator: null, alternativeClauseId: null, clauseOperator: null }
  const items = [...fixture(), doc(6, { ...standalone, requiredness: 'required',
    condition: '해외 거주 예외', recencyRequirement: '3개월 이내 발급' }),
  doc(7, { ...standalone, requiredness: 'optional' })]
  const props = { items, allItems: items, openedFields: new Set(['requiredDocuments']),
    counts: { awaiting_confirmation: 6, needs_review: 1 }, filter: 'all', selectedId: 2,
    pendingIds: new Set(), onToggleField() {}, onFilterChange() {}, onSelect() {},
    onEdit() {}, onConfirm() {}, onExclude() {}, onRevert() {} }
  const html = renderToStaticMarkup(createElement(ReviewItemList, props))
  assert.match(html, /<details[^>]+open/)
  for (const label of ['서류 5개', '검토 필요 1개', '필수 제출', '선택 제출', '해당하는 경우 제출',
    '아래 선택지 중 하나 이상 제출', '아래 요건 모두 충족', '아래 서류 중 하나 이상 제출',
    '해외 거주 예외', '3개월 이내 발급', '수정', '제외', '확정']) assert.ok(html.includes(label), label)
  const closed = items.map((item) => ({ ...item, reviewRequired: false }))
  const closedHtml = renderToStaticMarkup(createElement(ReviewItemList, { ...props, items: closed, allItems: closed }))
  assert.match(closedHtml, /<details/)
  assert.doesNotMatch(closedHtml, /<details[^>]+open/)
  assert.match(closedHtml, /서류 5개.*검토 필요 0개/)
})

test('renders distinct review guidance without displaying diagnostic notes', () => {
  const item = { reviewRequired: true,
    reviewReasons: ['exception_complex', 'conflicting_source', 'unknown', 'other', 'exception_complex'],
    reviewNote: 'source_value · Gemini 정규화 · 규칙 후보' }
  const result = getReviewExplanation(item)
  assert.equal(result.length, 3)
  assert.match(result[0], /조건과 예외/)
  assert.match(result[1], /원문 안내가 서로 달라/)
  assert.equal(result[2], '원문과 분석 결과를 함께 확인해 주세요.')
  assert.doesNotMatch(result.join(' '), /source_value|Gemini|규칙 후보/)
  assert.match(item.reviewNote, /source_value/)
  assert.deepEqual(getReviewExplanation({ ...item, reviewReasons: [] }), [result[2]])
  assert.deepEqual(getReviewExplanation({ ...item, reviewRequired: false }), [])
})
