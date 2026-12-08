import { useEffect, useState } from 'react'
import './App.css'
import NavBar from './components/Navbar'
import {
  getCurrentUser,
  login,
  logout,
  type AuthUser,
} from './auth'

function App() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isCheckingSession, setIsCheckingSession] = useState(true)
  const [sessionError, setSessionError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    getCurrentUser(controller.signal)
      .then(setUser)
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setSessionError(
          error instanceof Error
            ? error.message
            : 'No se pudo comprobar la sesión.',
        )
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsCheckingSession(false)
      })
    return () => controller.abort()
  }, [])

  async function handleLogin(email: string, password: string) {
    const authenticatedUser = await login(email, password)
    setUser(authenticatedUser)
    setSessionError(null)
  }

  async function handleLogout() {
    await logout()
    setUser(null)
  }

  return (
    <div className="App min-h-screen text-white">
      <NavBar
        user={user}
        isCheckingSession={isCheckingSession}
        onLogin={handleLogin}
        onLogout={handleLogout}
      />
      <main className="mx-auto w-full max-w-6xl p-4">
        {sessionError && (
          <p
            className="mb-4 rounded-lg border border-red-300/30 bg-red-950/40 p-3 text-sm text-red-100"
            role="alert"
          >
            {sessionError}
          </p>
        )}
        <h1 className="text-2xl font-semibold">Bienvenido a RemindMe!</h1>
        <p className="mt-3">Tu aplicación de recordatorios personal</p>
      </main>
    </div>
  )
}

export default App
