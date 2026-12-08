import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { AuthUser } from '../auth'

interface NavBarProps {
  user: AuthUser | null
  isCheckingSession: boolean
  onLogin: (email: string, password: string) => Promise<void>
  onLogout: () => Promise<void>
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Ocurrió un error inesperado.'
}

export default function NavBar({
  user,
  isCheckingSession,
  onLogin,
  onLogout,
}: NavBarProps) {
  const [isLoginOpen, setIsLoginOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [loginError, setLoginError] = useState<string | null>(null)
  const [logoutError, setLogoutError] = useState<string | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (isLoginOpen && !dialog.open) dialog.showModal()
    if (!isLoginOpen && dialog.open) dialog.close()
  }, [isLoginOpen])

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSubmitting(true)
    setLoginError(null)

    try {
      await onLogin(email, password)
      setPassword('')
      setIsLoginOpen(false)
    } catch (error: unknown) {
      setLoginError(getErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleLogout() {
    setLogoutError(null)
    try {
      await onLogout()
    } catch (error: unknown) {
      setLogoutError(getErrorMessage(error))
    }
  }

  return (
    <nav
      aria-label="Navegación principal"
      className="border-b border-white/10 bg-slate-900 px-4 py-3 text-white shadow-lg"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
        <a className="text-xl font-bold tracking-tight" href="/">
          RemindMe
        </a>

        <div className="ml-auto flex items-center">
          {isCheckingSession ? (
            <span className="text-sm text-slate-300" role="status">
              Comprobando sesión…
            </span>
          ) : user ? (
            <details className="relative">
              <summary className="flex max-w-64 cursor-pointer list-none items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300">
                <span className="truncate">{user.email}</span>
                <svg
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    d="m6 9 6 6 6-6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  />
                </svg>
              </summary>
              <div className="absolute right-0 z-10 mt-2 min-w-48 rounded-lg border border-slate-200 bg-white p-2 text-slate-800 shadow-xl">
                {logoutError && (
                  <p className="mb-2 rounded-md bg-red-50 p-2 text-sm text-red-700" role="alert">
                    {logoutError}
                  </p>
                )}
                <button
                  className="w-full rounded-md px-3 py-2 text-left text-sm hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-500"
                  onClick={handleLogout}
                  type="button"
                >
                  Cerrar sesión
                </button>
              </div>
            </details>
          ) : (
            <button
              className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
              onClick={() => {
                setLoginError(null)
                setIsLoginOpen(true)
              }}
              type="button"
            >
              Iniciar sesión
            </button>
          )}
        </div>
      </div>

      <dialog
        aria-labelledby="login-title"
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/60"
        onCancel={() => setIsLoginOpen(false)}
        onClose={() => setIsLoginOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setIsLoginOpen(false)
        }}
        ref={dialogRef}
      >
        <div className="p-6 sm:p-8">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold" id="login-title">
                Iniciar sesión
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Accede a tu cuenta de RemindMe.
              </p>
            </div>
            <button
              aria-label="Cerrar"
              className="rounded-md px-2 py-1 text-sm text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              onClick={() => setIsLoginOpen(false)}
              type="button"
            >
              Cerrar
            </button>
          </div>

          <form className="space-y-4" onSubmit={handleLogin}>
            <label className="block text-sm font-medium" htmlFor="login-email">
              Email
              <input
                autoComplete="username"
                autoFocus
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                id="login-email"
                onChange={(event) => setEmail(event.target.value)}
                required
                type="email"
                value={email}
              />
            </label>

            <label className="block text-sm font-medium" htmlFor="login-password">
              Contraseña
              <input
                autoComplete="current-password"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                id="login-password"
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
            </label>

            {loginError && (
              <p className="rounded-md bg-red-50 p-3 text-sm text-red-700" role="alert">
                {loginError}
              </p>
            )}

            <button
              className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? 'Ingresando…' : 'Iniciar sesión'}
            </button>
          </form>
        </div>
      </dialog>
    </nav>
  )
}