import {
  getApiUrl,
  getTranslatedErrorMessage,
  isTurnstileFailureResponse,
  TranslatedError,
} from './api'

export interface AuthUser {
  id: number
  email: string
  userConfirm: boolean
  createdAt: string
}

export type AuthActionKey =
  | 'auth.actions.checkSession'
  | 'auth.actions.register'
  | 'auth.actions.login'

export const getAuthErrorMessage = getTranslatedErrorMessage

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

async function readUser(response: Response, actionKey: AuthActionKey): Promise<AuthUser> {
  if (!response.ok) {
    if (response.status === 401) {
      throw new TranslatedError('auth.errors.invalidCredentials')
    }
    if (response.status === 403) {
      throw new TranslatedError('auth.errors.emailNotConfirmed')
    }
    if (response.status === 409) {
      throw new TranslatedError('auth.errors.emailAlreadyRegistered')
    }
    if (response.status === 400) {
      if (await isTurnstileFailureResponse(response)) {
        throw new TranslatedError('turnstile.errors.verificationFailed')
      }
      throw new TranslatedError('auth.errors.invalidRegistrationInput')
    }
    throw new TranslatedError('auth.errors.requestFailed', {
      actionKey,
      status: response.status,
    })
  }

  const result: unknown = await response.json()
  if (!isAuthUser(result)) {
    throw new TranslatedError('auth.errors.invalidUserPayload')
  }
  return result
}

export async function getCurrentUser(signal: AbortSignal): Promise<AuthUser | null> {
  const response = await fetch(`${getApiUrl()}/users/me`, {
    credentials: 'include',
    signal,
  })

  if (response.status === 401) return null
  return readUser(response, 'auth.actions.checkSession')
}

export async function register(
  email: string,
  password: string,
  turnstileToken: string,
): Promise<AuthUser> {
  const response = await fetch(`${getApiUrl()}/users`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password, turnstileToken }),
  })

  return readUser(response, 'auth.actions.register')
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

  return readUser(response, 'auth.actions.login')
}

export async function logout(): Promise<void> {
  const response = await fetch(`${getApiUrl()}/users/logout`, {
    method: 'POST',
    credentials: 'include',
  })

  if (response.status === 401) return
  if (!response.ok) {
    throw new TranslatedError('auth.errors.logoutFailed', {
      status: response.status,
    })
  }
}
