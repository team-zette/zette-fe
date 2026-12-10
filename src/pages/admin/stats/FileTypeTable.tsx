import { Card, ProgressBar } from '@/components/ui'
import { formatNumber } from '@/lib/format'
import type { FileTypeStats } from '@/types/adminStats'
import { FILE_TYPE_LABEL, formatRate, formatSeconds, getSuccessRate } from './statsData'

const TH = 'py-3 text-left font-normal type-body-13 text-ink-2'
const TD = 'py-3.5 type-body-14 text-ink'

export function FileTypeTable({ fileTypes }: { fileTypes: FileTypeStats[] }) {
  return (
    <Card className="overflow-x-auto px-5 py-2">
      <table className="w-full min-w-[720px] table-fixed">
        <caption className="sr-only">파일 형식별 분석 통계</caption>
        <colgroup>
          <col className="w-[24%]" />
          <col className="w-[9%]" />
          <col className="w-[9%]" />
          <col className="w-[30%]" />
          <col className="w-[16%]" />
          <col className="w-[12%]" />
        </colgroup>
        <thead className="border-b border-line">
          <tr>
            <th scope="col" className={`${TH} pl-3`}>
              파일 형식
            </th>
            <th scope="col" className={TH}>
              요청
            </th>
            <th scope="col" className={TH}>
              성공
            </th>
            <th scope="col" className={TH}>
              성공률
            </th>
            <th scope="col" className={TH}>
              처리시간 p50
            </th>
            <th scope="col" className={TH}>
              p95
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {fileTypes.map((row) => {
            const rate = getSuccessRate(row.successCount, row.requestCount)
            return (
              <tr key={row.fileType}>
                <th scope="row" className={`${TD} pl-3 text-left font-normal`}>
                  {FILE_TYPE_LABEL[row.fileType]}
                </th>
                <td className={TD}>{formatNumber(row.requestCount)}</td>
                <td className={TD}>{formatNumber(row.successCount)}</td>
                <td className={TD}>
                  <div className="flex items-center gap-3 pr-6">
                    <ProgressBar value={rate} label={`${FILE_TYPE_LABEL[row.fileType]} 성공률`} />
                    <span className="w-12 shrink-0 text-right">{formatRate(rate)}%</span>
                  </div>
                </td>
                <td className={TD}>{formatSeconds(row.p50Seconds)}</td>
                <td className={TD}>{formatSeconds(row.p95Seconds)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </Card>
  )
}
