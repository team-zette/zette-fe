import { Card, ProgressBar } from '@/components/ui'
import { formatNumber } from '@/lib/format'
import type { FileTypeStats } from '@/types/adminStats'
import { formatRate } from './statsData'

const TH = 'py-3 text-left font-normal type-body-13 text-ink-2'
const TD = 'py-3.5 type-body-14 text-ink'
const FILE_TYPE_LABEL = { PDF: 'PDF', HWP: 'HWP', DOCX: 'DOCX', IMAGE: '이미지' }

function formatDuration(ms: number | null | undefined) {
  return ms == null ? '—' : `${formatNumber(ms / 1000)}초`
}

export function FileTypeTable({ fileTypes }: { fileTypes: FileTypeStats[] }) {
  return (
    <Card className="overflow-x-auto px-5 py-2">
      <table className="w-full min-w-[760px] table-fixed">
        <caption className="pt-2 text-left type-body-13 text-ink-2">
          파일 형식별 처리시간은 성공한 작업의 접수부터 완료까지예요.
        </caption>
        <thead className="border-b border-line">
          <tr>
            {[
              '파일 형식',
              '요청',
              '성공',
              '실패',
              '시간 초과',
              '처리 중',
              '성공률',
              '처리시간 p50 · p95',
            ].map((label) => (
              <th scope="col" key={label} className={TH}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {fileTypes.map((row) => {
            const ended = row.succeededCount + row.failedCount + row.timedOutCount
            const rate = ended === 0 ? null : row.succeededCount / ended
            return (
              <tr key={row.fileType}>
                <th scope="row" className={`${TD} text-left font-normal`}>
                  {FILE_TYPE_LABEL[row.fileType]}
                </th>
                <td className={TD}>{formatNumber(row.requestCount)}</td>
                <td className={TD}>{formatNumber(row.succeededCount)}</td>
                <td className={TD}>{formatNumber(row.failedCount)}</td>
                <td className={TD}>{formatNumber(row.timedOutCount)}</td>
                <td className={TD}>{formatNumber(row.processingCount)}</td>
                <td className={TD}>
                  {rate === null ? (
                    '—'
                  ) : (
                    <div className="flex items-center gap-2 pr-3">
                      <ProgressBar
                        value={rate * 100}
                        label={`${FILE_TYPE_LABEL[row.fileType]} 성공률`}
                      />
                      <span className="shrink-0">{formatRate(rate)}</span>
                    </div>
                  )}
                </td>
                <td className={TD}>
                  {formatDuration(row.durationMs?.p50)} · {formatDuration(row.durationMs?.p95)}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </Card>
  )
}
