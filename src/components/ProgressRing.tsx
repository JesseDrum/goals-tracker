interface Props {
  value: number
  total: number
  size?: number
  strokeWidth?: number
  className?: string
}

export function ProgressRing({ value, total, size = 30, strokeWidth = 3, className = '' }: Props) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const fraction = total > 0 ? value / total : 0
  const offset = circumference * (1 - fraction)
  const complete = total > 0 && value >= total

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={`shrink-0 -rotate-90 ${className}`}
      role="img"
      aria-label={`${value} of ${total} sub-tasks done`}
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        strokeWidth={strokeWidth}
        className="fill-none stroke-ink-200 dark:stroke-ink-700"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        strokeWidth={strokeWidth}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        className={`fill-none transition-[stroke-dashoffset] duration-300 ${
          complete ? 'stroke-emerald-600' : 'stroke-accent-500'
        }`}
      />
    </svg>
  )
}
