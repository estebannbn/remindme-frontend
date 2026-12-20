import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { TranslatedError } from '../api'
import { getAuthErrorMessage, type AuthUser } from '../auth'
import { SUPPORTED_LANGUAGES } from '../i18n'
import TurnstileWidget from './TurnstileWidget'

type AuthMode = 'login' | 'register'

interface NavBarProps {
  user: AuthUser | null
  isCheckingSession: boolean
  isAuthOpen: boolean
  onAuthOpenChange: (open: boolean) => void
  onLogin: (email: string, password: string) => Promise<void>
  onRegister: (
    email: string,
    password: string,
    turnstileToken: string,
  ) => Promise<void>
  onLogout: () => Promise<void>
}

export default function NavBar({
  user,
  isCheckingSession,
  isAuthOpen,
  onAuthOpenChange,
  onLogin,
  onRegister,
  onLogout,
}: NavBarProps) {
  const { t, i18n } = useTranslation()
  const [authMode, setAuthMode] = useState<AuthMode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [authError, setAuthError] = useState<unknown>(null)
  const [confirmationEmailSentTo, setConfirmationEmailSentTo] = useState<string | null>(
    null,
  )
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null)
  const [turnstileResetKey, setTurnstileResetKey] = useState(0)
  const [logoutError, setLogoutError] = useState<unknown>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const emailInputRef = useRef<HTMLInputElement>(null)

  const isRegisterMode = authMode === 'register'
  const modeKey = isRegisterMode ? 'register' : 'login'
  const currentLanguage = SUPPORTED_LANGUAGES.some(
    (language) => language.code === i18n.resolvedLanguage,
  )
    ? i18n.resolvedLanguage
    : SUPPORTED_LANGUAGES[0].code

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (isAuthOpen && !dialog.open) dialog.showModal()
    if (!isAuthOpen && dialog.open) dialog.close()
  }, [isAuthOpen])

  function openAuthModal() {
    setAuthMode('login')
    setAuthError(null)
    setConfirmationEmailSentTo(null)
    setTurnstileToken(null)
    setPassword('')
    onAuthOpenChange(true)
  }

  function closeAuthModal() {
    onAuthOpenChange(false)
    setAuthMode('login')
    setAuthError(null)
    setConfirmationEmailSentTo(null)
    setTurnstileToken(null)
    setPassword('')
  }

  function switchAuthMode(nextMode: AuthMode) {
    setAuthMode(nextMode)
    setAuthError(null)
    setConfirmationEmailSentTo(null)
    setTurnstileToken(null)
    setPassword('')
    emailInputRef.current?.focus()
  }

  async function handleAuthSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setAuthError(null)
    setConfirmationEmailSentTo(null)

    if (isRegisterMode && !turnstileToken) {
      setAuthError(new TranslatedError('turnstile.errors.required'))
      return
    }

    setIsSubmitting(true)

    try {
      if (isRegisterMode) {
        const registeredEmail = email.trim()
        await onRegister(registeredEmail, password, turnstileToken!)
        setPassword('')
        setTurnstileToken(null)
        setAuthMode('login')
        setConfirmationEmailSentTo(registeredEmail)
      } else {
        await onLogin(email, password)
        setEmail('')
        closeAuthModal()
      }
    } catch (error: unknown) {
      setAuthError(error)
      if (isRegisterMode) {
        setTurnstileToken(null)
        setTurnstileResetKey((prev) => prev + 1)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleLogout() {
    setLogoutError(null)
    try {
      await onLogout()
    } catch (error: unknown) {
      setLogoutError(error)
    }
  }

  return (
    <nav
      aria-label={t('nav.ariaLabel')}
      className="border-b border-white/10 bg-slate-900 px-4 py-3 text-white shadow-lg"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
        <a className="text-xl font-bold tracking-tight" href="/">
          {t('nav.brand')}
        </a>

        <div className="ml-auto flex items-center gap-3">
          <label className="sr-only" htmlFor="language-select">
            {t('nav.languageLabel')}
          </label>
          <select
            aria-label={t('nav.languageLabel')}
            className="cursor-pointer rounded-lg border border-white/15 bg-slate-800 px-2.5 py-2 text-sm text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
            id="language-select"
            onChange={(event) => {
              void i18n.changeLanguage(event.target.value)
            }}
            value={currentLanguage}
          >
            {SUPPORTED_LANGUAGES.map((language) => (
              <option key={language.code} value={language.code}>
                {language.label}
              </option>
            ))}
          </select>

          {isCheckingSession ? (
            <span className="text-sm text-slate-300" role="status">
              {t('nav.checkingSession')}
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
                {logoutError !== null && (
                  <p className="mb-2 rounded-md bg-red-50 p-2 text-sm text-red-700" role="alert">
                    {getAuthErrorMessage(logoutError, t)}
                  </p>
                )}
                <button
                  className="w-full rounded-md px-3 py-2 text-left text-sm hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-500"
                  onClick={handleLogout}
                  type="button"
                >
                  {t('nav.logout')}
                </button>
              </div>
            </details>
          ) : (
            <button
              className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
              onClick={openAuthModal}
              type="button"
            >
              {t('nav.login')}
            </button>
          )}
        </div>
      </div>

      <dialog
        aria-labelledby="auth-modal-title"
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/60"
        onCancel={closeAuthModal}
        onClose={closeAuthModal}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeAuthModal()
        }}
        ref={dialogRef}
      >
        <div className="p-6 sm:p-8">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold" id="auth-modal-title">
                {t(`auth.${modeKey}.title`)}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {t(`auth.${modeKey}.subtitle`)}
              </p>
            </div>
            <button
              aria-label={t('common.close')}
              className="rounded-md px-2 py-1 text-sm text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              onClick={closeAuthModal}
              type="button"
            >
              {t('common.close')}
            </button>
          </div>

          <form className="space-y-4" onSubmit={handleAuthSubmit}>
            <label className="block text-sm font-medium" htmlFor="auth-email">
              {t('auth.fields.email')}
              <input
                autoComplete={isRegisterMode ? 'email' : 'username'}
                autoFocus
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                id="auth-email"
                onChange={(event) => setEmail(event.target.value)}
                ref={emailInputRef}
                required
                type="email"
                value={email}
              />
            </label>

            <label className="block text-sm font-medium" htmlFor="auth-password">
              {t('auth.fields.password')}
              <input
                autoComplete={isRegisterMode ? 'new-password' : 'current-password'}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                id="auth-password"
                maxLength={4096}
                minLength={isRegisterMode ? 8 : undefined}
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
              {isRegisterMode && (
                <span className="mt-1 block text-xs font-normal text-slate-500">
                  {t('auth.fields.passwordMinHint')}
                </span>
              )}
            </label>

            {isAuthOpen && isRegisterMode && (
              <TurnstileWidget
                action="register"
                onTokenChange={setTurnstileToken}
                resetKey={turnstileResetKey}
                theme="light"
              />
            )}

            {confirmationEmailSentTo && (
              <p className="rounded-md bg-emerald-50 p-3 text-sm text-emerald-800" role="status">
                {t('auth.register.confirmationSent', {
                  email: confirmationEmailSentTo,
                })}
              </p>
            )}

            {authError !== null && (
              <p className="rounded-md bg-red-50 p-3 text-sm text-red-700" role="alert">
                {getAuthErrorMessage(authError, t)}
              </p>
            )}

            <button
              className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting
                ? t(`auth.${modeKey}.submitting`)
                : t(`auth.${modeKey}.submit`)}
            </button>
          </form>

          <p className="mt-4 text-center text-sm text-slate-600">
            {isRegisterMode ? t('auth.register.hasAccount') : t('auth.login.noAccount')}{' '}
            <button
              className="font-semibold text-indigo-600 hover:text-indigo-500 hover:underline disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isSubmitting}
              onClick={() => switchAuthMode(isRegisterMode ? 'login' : 'register')}
              type="button"
            >
              {isRegisterMode
                ? t('auth.register.switchToLogin')
                : t('auth.login.switchToRegister')}
            </button>
          </p>
        </div>
      </dialog>
    </nav>
  )
}
