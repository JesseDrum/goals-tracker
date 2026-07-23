import { useState, type FormEvent } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { inputClass, primaryButtonClass } from '../../lib/ui'

type Mode = 'magic_link' | 'password'
type PasswordAction = 'sign_in' | 'sign_up'

const AUTH_TIMEOUT_MS = 10_000
const TIMEOUT_MESSAGE = 'Request timed out — check your connection or Supabase project status'

function withTimeout<T>(promise: Promise<T>, ms: number, message: string): Promise<T> {
  let timeoutId: ReturnType<typeof setTimeout>
  const timeout = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error(message)), ms)
  })
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timeoutId))
}

export function LoginPage() {
  const [mode, setMode] = useState<Mode>('magic_link')
  const [passwordAction, setPasswordAction] = useState<PasswordAction>('sign_in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState<{ kind: 'idle' | 'error' | 'success'; message?: string }>({
    kind: 'idle',
  })

  function describeError(error: { message: string; code?: string; status?: number }): string {
    return error.code ? `${error.message} (${error.code})` : error.message
  }

  async function handleMagicLink(e: FormEvent) {
    e.preventDefault()
    console.log('[auth] magic link submit clicked', { email })
    setSubmitting(true)
    setStatus({ kind: 'idle' })
    try {
      const { error } = await withTimeout(
        supabase.auth.signInWithOtp({
          email,
          options: { emailRedirectTo: window.location.origin },
        }),
        AUTH_TIMEOUT_MS,
        TIMEOUT_MESSAGE,
      )
      console.log('[auth] signInWithOtp response', { error })
      if (error) {
        setStatus({ kind: 'error', message: describeError(error) })
      } else {
        setStatus({ kind: 'success', message: 'Check your email for a magic sign-in link.' })
      }
    } catch (err) {
      console.error('[auth] signInWithOtp failed', err)
      setStatus({ kind: 'error', message: err instanceof Error ? err.message : 'Unexpected error sending magic link' })
    } finally {
      setSubmitting(false)
    }
  }

  async function handlePassword(e: FormEvent) {
    e.preventDefault()
    console.log('[auth] password submit clicked', { passwordAction, email })
    setSubmitting(true)
    setStatus({ kind: 'idle' })
    try {
      if (passwordAction === 'sign_up') {
        const { error } = await withTimeout(supabase.auth.signUp({ email, password }), AUTH_TIMEOUT_MS, TIMEOUT_MESSAGE)
        console.log('[auth] signUp response', { error })
        if (error) {
          setStatus({ kind: 'error', message: describeError(error) })
        } else {
          setStatus({ kind: 'success', message: 'Account created. Check your email to confirm, then sign in.' })
        }
      } else {
        const { error } = await withTimeout(
          supabase.auth.signInWithPassword({ email, password }),
          AUTH_TIMEOUT_MS,
          TIMEOUT_MESSAGE,
        )
        console.log('[auth] signInWithPassword response', { error })
        if (error) {
          setStatus({ kind: 'error', message: describeError(error) })
        }
        // On success, onAuthStateChange fires and GuestRoute redirects away —
        // no need to set a success status here.
      }
    } catch (err) {
      console.error('[auth] password submit failed', err)
      setStatus({ kind: 'error', message: err instanceof Error ? err.message : 'Unexpected error signing in' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative flex min-h-svh items-center justify-center overflow-hidden bg-ink-50 px-4 dark:bg-ink-950">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-80 w-80 -translate-x-1/2 -translate-y-1/3 rounded-full bg-accent-400/20 blur-3xl dark:bg-accent-500/10"
      />

      <div className="relative w-full max-w-sm rounded-2xl border border-ink-200 bg-white p-7 shadow-xl dark:border-ink-800 dark:bg-ink-900">
        <div className="mb-7 flex flex-col items-center text-center">
          <div className="mb-3 flex size-11 items-center justify-center rounded-2xl bg-accent-600 text-lg font-bold text-white shadow-sm">
            G
          </div>
          <h1 className="font-display text-xl font-bold tracking-tight text-ink-900 dark:text-ink-50">
            Goals Tracker
          </h1>
          <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">Set goals. Show up. Track the streak.</p>
        </div>

        <div className="relative mb-5 flex rounded-full bg-ink-100 p-1 dark:bg-ink-800">
          <div
            aria-hidden
            className="absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full bg-white shadow-sm transition-transform duration-200 ease-out dark:bg-ink-700"
            style={{ transform: mode === 'password' ? 'translateX(100%)' : 'translateX(0%)' }}
          />
          <button
            type="button"
            onClick={() => setMode('magic_link')}
            className={`relative z-10 flex-1 rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${
              mode === 'magic_link' ? 'text-accent-700 dark:text-accent-300' : 'text-ink-500 dark:text-ink-400'
            }`}
          >
            Magic link
          </button>
          <button
            type="button"
            onClick={() => setMode('password')}
            className={`relative z-10 flex-1 rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${
              mode === 'password' ? 'text-accent-700 dark:text-accent-300' : 'text-ink-500 dark:text-ink-400'
            }`}
          >
            Password
          </button>
        </div>

        {mode === 'magic_link' ? (
          <form onSubmit={handleMagicLink} className="space-y-3">
            <input
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
            <button type="submit" disabled={submitting} className={`w-full ${primaryButtonClass}`}>
              Send magic link
            </button>
          </form>
        ) : (
          <form onSubmit={handlePassword} className="space-y-3">
            <input
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
            <input
              type="password"
              required
              minLength={6}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
            />
            <button type="submit" disabled={submitting} className={`w-full ${primaryButtonClass}`}>
              {passwordAction === 'sign_up' ? 'Sign up' : 'Sign in'}
            </button>
            <button
              type="button"
              onClick={() => setPasswordAction(passwordAction === 'sign_up' ? 'sign_in' : 'sign_up')}
              className="w-full text-center text-xs font-medium text-ink-500 transition-colors hover:text-accent-600 dark:text-ink-400 dark:hover:text-accent-400"
            >
              {passwordAction === 'sign_up' ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
            </button>
          </form>
        )}

        {status.kind === 'error' && (
          <p className="mt-3 rounded-lg bg-coral-100 px-3 py-2 text-sm font-medium text-coral-700 dark:bg-coral-950 dark:text-coral-300">
            {status.message}
          </p>
        )}
        {status.kind === 'success' && (
          <p className="mt-3 rounded-lg bg-emerald-100 px-3 py-2 text-sm font-medium text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            {status.message}
          </p>
        )}
      </div>
    </div>
  )
}
