import { useEffect, useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import './App.css'
import CollectionDetail from './components/CollectionDetail'
import CollectionsList from './components/CollectionsList'
import NavBar from './components/Navbar'
import QuickReminderForm from './components/QuickReminderForm'
import {
  getCurrentUser,
  login,
  logout,
  register,
  type AuthUser,
} from './auth'
import type { CollectionItem } from './collections'
import type { QuickReminder } from './reminders'

type AppRoute =
  | { view: 'home' | 'quick-reminder' | 'collections' }
  | { view: 'collection-detail'; collectionId: number }

function routeFromPath(pathname: string): AppRoute {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path === '/collections') return { view: 'collections' }

  const collectionMatch = /^\/collections\/([1-9]\d*)$/.exec(path)
  if (collectionMatch) {
    const collectionId = Number(collectionMatch[1])
    if (Number.isSafeInteger(collectionId)) {
      return { view: 'collection-detail', collectionId }
    }
  }

  return { view: 'home' }
}

function App() {
  const { t } = useTranslation()
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isCheckingSession, setIsCheckingSession] = useState(true)
  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const [activeRoute, setActiveRoute] = useState<AppRoute>(() =>
    routeFromPath(window.location.pathname),
  )
  const [createdReminderEmail, setCreatedReminderEmail] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    getCurrentUser(controller.signal)
      .then(setUser)
      .catch(() => {
        if (!controller.signal.aborted) setUser(null)
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsCheckingSession(false)
      })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    function handlePopState() {
      setActiveRoute(routeFromPath(window.location.pathname))
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  function navigate(path: string, route: AppRoute) {
    if (window.location.pathname !== path) {
      window.history.pushState(null, '', path)
    }
    setActiveRoute(route)
  }

  async function handleLogin(email: string, password: string) {
    const authenticatedUser = await login(email, password)
    setUser(authenticatedUser)
  }

  async function handleRegister(email: string, password: string) {
    await register(email, password)
    const authenticatedUser = await login(email, password)
    setUser(authenticatedUser)
  }

  async function handleLogout() {
    await logout()
    setUser(null)
    navigate('/', { view: 'home' })
  }

  function handleOpenQuickReminder() {
    setCreatedReminderEmail(null)
    navigate('/', { view: 'quick-reminder' })
  }

  function handleOpenCollections() {
    setCreatedReminderEmail(null)
    navigate('/collections', { view: 'collections' })
  }

  function handleSelectCollection(collection: CollectionItem) {
    navigate(`/collections/${collection.id}`, {
      view: 'collection-detail',
      collectionId: collection.id,
    })
  }

  function handleQuickReminderCreated(reminder: QuickReminder) {
    setCreatedReminderEmail(reminder.quickReminderEmail ?? user?.email ?? '')
    navigate('/', { view: 'home' })
  }

  const isTopAlignedView =
    activeRoute.view === 'collections' || activeRoute.view === 'collection-detail'

  return (
    <div className="App flex min-h-screen flex-col text-white">
      <NavBar
        user={user}
        isCheckingSession={isCheckingSession}
        isAuthOpen={isAuthOpen}
        onAuthOpenChange={setIsAuthOpen}
        onLogin={handleLogin}
        onRegister={handleRegister}
        onLogout={handleLogout}
      />
      <main
        className={`mx-auto flex w-full max-w-4xl flex-1 flex-col items-center px-4 ${
          isTopAlignedView ? 'justify-start py-8 sm:py-10' : 'justify-center py-12 text-center'
        }`}
      >
        {activeRoute.view === 'quick-reminder' ? (
          <QuickReminderForm
            user={user}
            onCancel={() => navigate('/', { view: 'home' })}
            onCreated={handleQuickReminderCreated}
          />
        ) : activeRoute.view === 'collections' && user ? (
          <CollectionsList
            onBackHome={() => navigate('/', { view: 'home' })}
            onSelectCollection={handleSelectCollection}
          />
        ) : activeRoute.view === 'collection-detail' && user ? (
          <CollectionDetail
            key={activeRoute.collectionId}
            collectionId={activeRoute.collectionId}
            onBack={() => {
              navigate('/collections', { view: 'collections' })
            }}
          />
        ) : (
          <>
            {createdReminderEmail && (
              <p
                className="mb-8 w-full max-w-xl rounded-lg border border-emerald-300/30 bg-emerald-950/40 p-3 text-sm text-emerald-100"
                role="status"
              >
                {t('home.quickReminderCreated', { email: createdReminderEmail })}
              </p>
            )}

            <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {t('home.welcome')}
            </h1>

            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6">
              <button
                className="min-w-60 cursor-pointer rounded-xl bg-indigo-500 px-6 py-4 text-base font-semibold text-white shadow-lg transition hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
                onClick={handleOpenQuickReminder}
                type="button"
              >
                {t('home.quickReminder')}
              </button>

              {!isCheckingSession && user && (
                <button
                  className="min-w-60 cursor-pointer rounded-xl border border-white/20 bg-slate-900/70 px-6 py-4 text-base font-semibold text-white shadow-lg transition hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
                  onClick={handleOpenCollections}
                  type="button"
                >
                  {t('home.manageCollections')}
                </button>
              )}
            </div>

            {!isCheckingSession && !user && (
              <p className="mt-10 text-sm text-slate-200 sm:text-base">
                <Trans
                  i18nKey="home.loginPrompt"
                  components={{
                    loginButton: (
                      <button
                        className="cursor-pointer font-semibold text-indigo-300 underline decoration-indigo-300/60 underline-offset-4 hover:text-indigo-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
                        onClick={() => setIsAuthOpen(true)}
                        type="button"
                      />
                    ),
                  }}
                />
              </p>
            )}
          </>
        )}
      </main>
    </div>
  )
}

export default App
