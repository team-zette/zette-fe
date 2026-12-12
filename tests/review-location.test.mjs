import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { build } from 'esbuild'

const { outputFiles } = await build({
  entryPoints: ['src/pages/review/reviewItems.ts'],
  tsconfig: 'tsconfig.app.json',
  define: { 'import.meta.env.VITE_API_BASE_URL': '""' },
  bundle: true,
  format: 'esm',
  write: false,
})
const moduleUrl = `data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString('base64')}`
const { FIELD_LABEL, getDisplayValue, getLocationParts, getHighlights } = await import(moduleUrl)

test('summary and detail use a neutral period label while preserving edited values and quotes', () => {
  assert.equal(FIELD_LABEL.periods, '기간')
  for (const component of ['ReviewSummary', 'ReviewRow']) {
    const source = readFileSync(`src/pages/review/${component}.tsx`, 'utf8')
    assert.match(source, /'기간 미확정'/)
    assert.doesNotMatch(source, /신청 기간 미확정/)
  }
  const item = { sourceValue: '활동 기간', editedValue: { text: '수정한 기간' }, evidenceQuote: '활동 기간 안내' }
  assert.equal(getDisplayValue(item), '수정한 기간')
  assert.deepEqual(getHighlights(item), ['활동 기간'])
})

test('PDF display combines verified page and hint, and hides diagnostics', () => {
  assert.deepEqual(getLocationParts({
    sourceLocation: { page: 1, locatorText: '페이지 상단', locationNote: 'internal diagnostic' },
  }), ['1페이지', '상단'])
  assert.deepEqual(getLocationParts({
    sourceLocation: { page: 1, locatorText: 'p.1', locationNote: 'internal diagnostic' },
  }), ['1페이지'])
})

test('section, paragraph, table and merged cell remain visible', () => {
  assert.deepEqual(getLocationParts({
    sourceLocation: { section: 'Section0', paragraphIndex: 2, tableIndex: 1, cell: 'A1:B2' },
  }), ['1절', '표 2', '3번째 문단', '병합 셀 A1:B2'])
  assert.deepEqual(getLocationParts({ sourceLocation: { cell: 'AA3' } }), ['AA열 3행'])
})

test('image regions and absent locations use existing fallbacks', () => {
  const sourceLocation = { locatorType: 'image_region', imageRegion: { y: 10 } }
  assert.deepEqual(getLocationParts({ sourceLocation }), ['이미지 영역'])
  assert.deepEqual(getLocationParts({
    sourceLocation: { ...sourceLocation, locatorText: '이미지 중단' },
  }), ['이미지 중단'])
  assert.deepEqual(getLocationParts({ sourceLocation: null }), [])
  assert.deepEqual(getLocationParts({ sourceLocation: { locationNote: 'internal' } }), [])
  assert.deepEqual(getLocationParts({ sourceLocation: { locatorType: 'document_scope' } }), ['문서 전체'])
})

test('only a source value that appears in the quote is highlighted', () => {
  const item = {
    sourceValue: '접수',
    evidenceQuote: '페이지 상단에 접수 안내가 있습니다.',
    sourceLocation: { locatorText: '페이지 상단' },
  }
  assert.deepEqual(getHighlights(item), ['접수'])
  assert.deepEqual(getHighlights({ ...item, sourceValue: '마감' }), [])
})
