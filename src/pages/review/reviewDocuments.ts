import { getReviewStatus, type ReviewItem } from './reviewItems'

type Operator = 'any_of' | 'all_of'
const text = (value: unknown) => typeof value === 'string' && value.trim() ? value.trim() : undefined
const operator = (value: unknown): Operator | undefined =>
  value === 'any_of' || value === 'all_of' ? value : undefined

function documentValue(item: ReviewItem) {
  return item.editedValue ? item.editedValue.normalizedValue : item.normalizedValue
}

export function getDocumentDetails(item: ReviewItem) {
  const value = documentValue(item)
  const name = text(value?.name)
  if (item.field !== 'requiredDocuments' || !name) return undefined
  const requiredness = value?.requiredness
  const formats = Array.isArray(value?.acceptedFormats)
    ? [...new Set(value.acceptedFormats.flatMap((entry) => {
      const format = text(entry)
      return format ? [format.toUpperCase()] : []
    }))]
    : []
  return {
    name: item.editedValue?.text ?? name,
    requiredness: requiredness === 'required' ? '필수 제출'
      : requiredness === 'conditional' ? '해당하는 경우 제출'
        : requiredness === 'optional' ? '선택 제출' : undefined,
    condition: text(value?.condition),
    recency: text(value?.recencyRequirement),
    formats: formats.length ? formats.join(' 또는 ') : undefined,
  }
}

function relationship(item: ReviewItem) {
  const value = documentValue(item)
  const group = text(value?.alternativeGroupId)
  const bundle = text(value?.alternativeBundleId)
  const clause = text(value?.alternativeClauseId)
  const setOp = operator(value?.alternativeSetOperator)
  const bundleOp = operator(value?.bundleOperator)
  const clauseOp = operator(value?.clauseOperator)
  if (!group || !bundle || !clause || !setOp || !bundleOp || !clauseOp || !getDocumentDetails(item)) return
  return { group, bundle, clause, setOp, bundleOp, clauseOp }
}

interface Clause {
  id: string
  operator: Operator
  items: ReviewItem[]
}

interface Bundle {
  id: string
  operator: Operator
  clauses: Clause[]
}

export type DocumentGroup = {
  id: string
  operator: Operator
  bundles: Bundle[]
  count: number
  reviewCount: number
  commonCondition?: string
}

function makeGroup(id: string, items: ReviewItem[]): DocumentGroup | undefined {
  if (items.length < 2) return
  const bundles = new Map<string, Bundle>()
  const clauseOwners = new Map<string, string>()
  let setOp: Operator | undefined
  for (const item of items) {
    const relation = relationship(item)
    if (!relation || relation.group !== id || (setOp && setOp !== relation.setOp)) return
    setOp = relation.setOp
    const owner = clauseOwners.get(relation.clause)
    if (owner && owner !== relation.bundle) return
    clauseOwners.set(relation.clause, relation.bundle)
    let bundle = bundles.get(relation.bundle)
    if (!bundle) {
      bundle = { id: relation.bundle, operator: relation.bundleOp, clauses: [] }
      bundles.set(bundle.id, bundle)
    }
    if (bundle.operator !== relation.bundleOp) return
    let clause = bundle.clauses.find((entry) => entry.id === relation.clause)
    if (!clause) {
      clause = { id: relation.clause, operator: relation.clauseOp, items: [] }
      bundle.clauses.push(clause)
    }
    if (clause.operator !== relation.clauseOp) return
    clause.items.push(item)
  }
  if (!setOp) return
  const firstCondition = getDocumentDetails(items[0])?.condition
  return {
    id, operator: setOp, bundles: [...bundles.values()], count: items.length,
    reviewCount: items.filter((item) => ['needs_review', 'reconfirm'].includes(getReviewStatus(item))).length,
    commonCondition: firstCondition && items.every(
      (item) => getDocumentDetails(item)?.condition === firstCondition,
    ) ? firstCondition : undefined,
  }
}

export type DocumentEntry = { item: ReviewItem; legacy: boolean } | { group: DocumentGroup }

export function groupReviewDocuments(visible: ReviewItem[], all: ReviewItem[]): DocumentEntry[] {
  const members = new Map<string, ReviewItem[]>()
  for (const item of all) {
    const ids = new Set([
      text(item.normalizedValue?.alternativeGroupId), text(documentValue(item)?.alternativeGroupId),
    ])
    for (const id of ids) {
      if (!id) continue
      const list = members.get(id) ?? []
      list.push(item)
      members.set(id, list)
    }
  }
  const groups = new Map<string, DocumentGroup>()
  const visibleIds = new Set(visible.map((item) => item.itemId))
  for (const [id, items] of members) {
    if (!items.every((item) => visibleIds.has(item.itemId)
      && (!text(item.normalizedValue?.alternativeGroupId) || text(item.normalizedValue?.alternativeGroupId) === id))) continue
    const group = makeGroup(id, items)
    if (group) groups.set(id, group)
  }
  const rendered = new Set<string>()
  return visible.flatMap<DocumentEntry>((item) => {
    const value = documentValue(item)
    const id = text(item.normalizedValue?.alternativeGroupId) ?? text(value?.alternativeGroupId)
    const group = id && groups.get(id)
    if (!id || !group) return [{ item, legacy: Boolean(id || value?.alternativeSetOperator
      || value?.alternativeBundleId || value?.alternativeClauseId || value?.bundleOperator || value?.clauseOperator) }]
    if (rendered.has(id)) return []
    rendered.add(id)
    return [{ group }]
  })
}
