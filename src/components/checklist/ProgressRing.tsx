/** Figma: Progress Ring — 46 × 46, 두께 6, 12시 방향에서 시계 방향 */
export interface ProgressRingProps {
  /** 0–100 */
  value: number
  className?: string
}

const SIZE = 46
const STROKE = 5.98
const RADIUS = (SIZE - STROKE) / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function ProgressRing({ value, className }: ProgressRingProps) {
  const pct = Math.min(100, Math.max(0, value))
  const center = SIZE / 2

  return (
    <svg
      role="img"
      aria-label={`진행률 ${Math.round(pct)}%`}
      className={className}
      width={SIZE}
      height={SIZE}
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      fill="none"
    >
      {/* 바탕 링 */}
      <circle
        cx={center}
        cy={center}
        r={RADIUS}
        stroke="currentColor"
        strokeWidth={STROKE}
        className="text-on-dark-track"
      />
      {/* 진행 호 */}
      {pct > 0 && (
        <circle
          cx={center}
          cy={center}
          r={RADIUS}
          stroke="currentColor"
          strokeWidth={STROKE}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - pct / 100)}
          transform={`rotate(-90 ${center} ${center})`}
          className="text-review"
        />
      )}
    </svg>
  )
}