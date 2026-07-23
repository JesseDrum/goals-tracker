import { Navigate, Outlet } from 'react-router-dom'
import { useSession } from './AuthProvider'

// Guards routes meant for signed-out users only (e.g. /login). Symmetric to
// ProtectedRoute: without this, an already-authenticated session never
// navigates away from /login on its own after sign-in or on refresh.
export function GuestRoute() {
  const { session, loading } = useSession()

  if (loading) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-ink-50 text-sm text-ink-500 dark:bg-ink-950 dark:text-ink-400">
        Loading…
      </div>
    )
  }

  if (session) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
