export interface AuthUser {
  id: number
  email: string
  userConfirm: boolean
  createdAt: string
}

const API_URL = import.meta.env.VITE_API_URL?.replace(/\/+$/, '')

function getApiUrl() {
  if (!API_URL) {
    throw new Error('Falta configurar VITE_API_URL en el archivo .env.')
  }
  return API_URL
}

function isAuthUser(value: unknown): value is AuthUser {
  if (typeof value !== 'object' || value === null) return false

  const user = value as Record<string, unknown>
  return (
    typeof user.id === 'number' &&
    typeof user.email === 'string' &&
    typeof user.userConfirm === 'boolean' &&
    typeof user.createdAt === 'string'
  )
}

async function readUser(response: Response, action: string): Promise<AuthUser> {
  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('El email o la contraseña no son correctos.')
    }
    throw new Error(
      `No se pudo ${action}. El servidor respondió con HTTP ${response.status}.`,
    )
  }

  const result: unknown = await response.json()
  if (!isAuthUser(result)) {
    throw new Error('El servidor devolvió datos de usuario con un formato inválido.')
  }
  return result
}

export async function getCurrentUser(signal: AbortSignal): Promise<AuthUser | null> {
  const response = await fetch(`${getApiUrl()}/users/me`, {
    credentials: 'include',
    signal,
  })

  if (response.status === 401) return null
  return readUser(response, 'comprobar la sesión')
}

export async function login(email: string, password: string): Promise<AuthUser> {
  const response = await fetch(`${getApiUrl()}/users/login`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  })

  return readUser(response, 'iniciar sesión')
}

export async function logout(): Promise<void> {
  const response = await fetch(`${getApiUrl()}/users/logout`, {
    method: 'POST',
    credentials: 'include',
  })

  if (response.status === 401) return
  if (!response.ok) {
    throw new Error(
      `No se pudo cerrar sesión. El servidor respondió con HTTP ${response.status}.`,
    )
  }
}
