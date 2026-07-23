import type { GoalCategory } from '../../types/goal'

interface Props {
  value: GoalCategory | 'all'
  onChange: (value: GoalCategory | 'all') => void
}

const OPTIONS: (GoalCategory | 'all')[] = ['all', 'daily', 'monthly', 'yearly']

export function CategoryFilterTabs({ value, onChange }: Props) {
  const activeIndex = Math.max(0, OPTIONS.indexOf(value))

  return (
    <div className="relative flex rounded-full bg-ink-100 p-1 dark:bg-ink-800">
      <div
        aria-hidden
        className="absolute top-1 bottom-1 left-1 rounded-full bg-white shadow-sm transition-transform duration-200 ease-out dark:bg-ink-700"
        style={{
          width: `calc((100% - 8px) / ${OPTIONS.length})`,
          transform: `translateX(${activeIndex * 100}%)`,
        }}
      />
      {OPTIONS.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => onChange(option)}
          className={`relative z-10 flex-1 rounded-full px-3 py-1.5 text-sm font-semibold capitalize transition-colors ${
            value === option
              ? 'text-accent-700 dark:text-accent-300'
              : 'text-ink-500 hover:text-ink-700 dark:text-ink-400 dark:hover:text-ink-200'
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  )
}
