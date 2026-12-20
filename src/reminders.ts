import {
  getApiUrl,
  isTurnstileFailureResponse,
  TranslatedError,
} from './api'

export interface QuickReminder {
  id: number
  title: string
  content: string
  scheduledAt: string | null
  quickReminderEmail: string | null
  quickReminderConfirm: boolean
  createdAt: string
}

export interface CreateQuickReminderInput {
  title: string
  content: string
  scheduledAt: string
  quickReminderEmail: string
  turnstileToken?: string
}

export interface StandardReminder {
  id: number
  title: string
  content: string
  collectionId: number | null
  createdAt: string
}

export interface CreateStandardReminderInput {
  title: string
  content: string
}

export const MAX_REMINDER_TITLE_LENGTH = 100

/** Returns the trimmed URL if the input consists of a single http(s) link. */
export function extractSingleHttpUrl(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed || /\s/.test(trimmed)) return null

  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null
    }
    return parsed.toString()
  } catch {
    return null
  }
}

export async function fetchPageTitle(
  url: string,
  signal?: AbortSignal,
): Promise<string | null> {
  const endpoint = `${getApiUrl()}/reminders/page-title?url=${encodeURIComponent(url)}`
  const response = await fetch(endpoint, {
    credentials: 'include',
    signal,
  })

  if (!response.ok) return null

  const result: unknown = await response.json()
  if (typeof result !== 'object' || result === null) return null

  const title = (result as Record<string, unknown>).title
  if (typeof title !== 'string') return null

  const trimmed = title.trim()
  return trimmed ? trimmed.slice(0, MAX_REMINDER_TITLE_LENGTH) : null
}

function isQuickReminder(value: unknown): value is QuickReminder {
  if (typeof value !== 'object' || value === null) return false

  const reminder = value as Record<string, unknown>
  return (
    typeof reminder.id === 'number' &&
    typeof reminder.title === 'string' &&
    typeof reminder.content === 'string' &&
    (typeof reminder.scheduledAt === 'string' || reminder.scheduledAt === null) &&
    (typeof reminder.quickReminderEmail === 'string' ||
      reminder.quickReminderEmail === null) &&
    typeof reminder.quickReminderConfirm === 'boolean' &&
    typeof reminder.createdAt === 'string'
  )
}

export function isStandardReminder(value: unknown): value is StandardReminder {
  if (typeof value !== 'object' || value === null) return false

  const reminder = value as Record<string, unknown>
  return (
    typeof reminder.id === 'number' &&
    typeof reminder.title === 'string' &&
    typeof reminder.content === 'string' &&
    (typeof reminder.collectionId === 'number' || reminder.collectionId === null) &&
    typeof reminder.createdAt === 'string'
  )
}

export async function createQuickReminder(
  input: CreateQuickReminderInput,
): Promise<QuickReminder> {
  const response = await fetch(`${getApiUrl()}/reminders`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      title: input.title.trim(),
      content: input.content.trim(),
      scheduledAt: input.scheduledAt,
      quickReminderEmail: input.quickReminderEmail.trim(),
      ...(input.turnstileToken ? { turnstileToken: input.turnstileToken } : {}),
    }),
  })

  if (!response.ok) {
    if (response.status === 400) {
      if (await isTurnstileFailureResponse(response)) {
        throw new TranslatedError('turnstile.errors.verificationFailed')
      }
      throw new TranslatedError('quickReminder.errors.invalidInput')
    }
    throw new TranslatedError('quickReminder.errors.requestFailed', {
      status: response.status,
    })
  }

  const result: unknown = await response.json()
  if (!isQuickReminder(result)) {
    throw new TranslatedError('quickReminder.errors.invalidResponse')
  }
  return result
}

export async function createStandardReminder(
  collectionId: number,
  input: CreateStandardReminderInput,
): Promise<StandardReminder> {
  const response = await fetch(`${getApiUrl()}/reminders/${collectionId}`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      title: input.title.trim(),
      content: input.content.trim(),
    }),
  })

  if (!response.ok) {
    if (response.status === 401) {
      throw new TranslatedError('collections.errors.unauthorized')
    }
    throw new TranslatedError('standardReminder.errors.requestFailed', {
      status: response.status,
    })
  }

  const result: unknown = await response.json()
  if (!isStandardReminder(result) || result.collectionId !== collectionId) {
    throw new TranslatedError('standardReminder.errors.invalidResponse')
  }
  return result
}

export async function deleteReminder(reminderId: number): Promise<void> {
  const response = await fetch(`${getApiUrl()}/reminders/${reminderId}`, {
    method: 'DELETE',
    credentials: 'include',
  })

  if (!response.ok) {
    throw new TranslatedError('collections.errors.reminderDeleteFailed', {
      status: response.status,
    })
  }
}
