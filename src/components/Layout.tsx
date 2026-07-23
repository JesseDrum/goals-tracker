import { NavLink, Outlet } from 'react-router-dom'

const tabs = [
  { to: '/', label: 'Goals', end: true },
  { to: '/history', label: 'History', end: false },
  { to: '/settings', label: 'Settings', end: false },
]

export function Layout() {
  return (
    <div className="min-h-svh bg-ink-50 pb-20 dark:bg-ink-950">
      <Outlet />
      <nav className="fixed inset-x-0 bottom-0 flex border-t border-ink-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm dark:border-ink-800 dark:bg-ink-900/95">
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) =>
              `relative flex-1 py-3 text-center text-sm font-semibold transition-colors ${
                isActive ? 'text-accent-600 dark:text-accent-400' : 'text-ink-400 dark:text-ink-500'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute inset-x-6 top-0 h-0.5 rounded-full bg-accent-600 dark:bg-accent-400" />
                )}
                {tab.label}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
