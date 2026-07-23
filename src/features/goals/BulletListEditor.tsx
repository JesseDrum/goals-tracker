import type { Bullet } from '../../types/goal'

interface Props {
  bullets: Bullet[]
  onChange: (bullets: Bullet[]) => void
}

export function BulletListEditor({ bullets, onChange }: Props) {
  function updateText(index: number, text: string) {
    onChange(bullets.map((b, i) => (i === index ? { ...b, text } : b)))
  }

  function toggleDone(index: number) {
    onChange(bullets.map((b, i) => (i === index ? { ...b, done: !b.done } : b)))
  }

  function removeBullet(index: number) {
    onChange(bullets.filter((_, i) => i !== index))
  }

  function addBullet() {
    onChange([...bullets, { text: '' }])
  }

  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold text-ink-700 dark:text-ink-300">
        Sub-tasks / details <span className="font-normal text-ink-400 dark:text-ink-500">(optional)</span>
      </label>
      <div className="space-y-2">
        {bullets.map((bullet, index) => (
          <div key={index} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={!!bullet.done}
              onChange={() => toggleDone(index)}
              className="size-4 rounded border-ink-300 text-accent-600 accent-accent-600 focus:ring-accent-400 dark:border-ink-600"
            />
            <input
              type="text"
              value={bullet.text}
              onChange={(e) => updateText(index, e.target.value)}
              placeholder="Add a detail…"
              className="flex-1 rounded-lg border border-ink-200 bg-white px-2.5 py-1.5 text-sm text-ink-900 shadow-sm transition placeholder:text-ink-400 focus:border-accent-400 focus:outline-none focus:ring-2 focus:ring-accent-100 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-50 dark:focus:ring-accent-900"
            />
            <button
              type="button"
              onClick={() => removeBullet(index)}
              className="rounded-full p-1 text-ink-400 transition-colors hover:bg-coral-100 hover:text-coral-600 dark:hover:bg-coral-950 dark:hover:text-coral-400"
              aria-label="Remove bullet"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={addBullet}
        className="mt-2 text-sm font-semibold text-accent-600 transition-colors hover:text-accent-700 dark:text-accent-400 dark:hover:text-accent-300"
      >
        + Add bullet
      </button>
    </div>
  )
}
