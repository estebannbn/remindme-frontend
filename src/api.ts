import type { ParseKeysWithoutVariables, TFunction } from 'i18next'
import i18n from './i18n'

export type StaticTranslationKey = ParseKeysWithoutVariables<'translation'>
export type DynamicErrorKey =
  | 'auth.errors.requestFailed'
  | 'auth.errors.logoutFailed'
  | 'quickReminder.errors.requestFailed'
  | 'collections.errors.loadFailed'
  | 'collections.errors.collectionLoadFailed'
  | 'collections.createForm.errors.requestFailed'
  | 'collections.errors.remindersLoadFailed'
  | 'collections.errors.reminderDeleteFailed'
  | 'standardReminder.errors.requestFailed'

export type ErrorTranslationKey = StaticTranslationKey | DynamicErrorKey

export interface TranslatedErrorParams {
  actionKey?: StaticTranslationKey
  status?: number
}

export class TranslatedError extends Error {
  readonly key: ErrorTranslationKey
  readonly params: TranslatedErrorParams

  constructor(key: ErrorTranslationKey, params: TranslatedErrorParams = {}) {
    super(formatTranslatedError(i18n.t.bind(i18n), key, params))
    this.name = 'TranslatedError'
    this.key = key
    this.params = params
  }
}

export function formatTranslatedError(
  t: TFunction,
  key: ErrorTranslationKey,
  params: TranslatedErrorParams = {},
): string {
  switch (key) {
    case 'auth.errors.requestFailed':
      return t('auth.errors.requestFailed', {
        action: params.actionKey ? t(params.actionKey) : '',
        status: params.status ?? 0,
      })
    case 'auth.errors.logoutFailed':
      return t('auth.errors.logoutFailed', {
        status: params.status ?? 0,
      })
    case 'quickReminder.errors.requestFailed':
      return t('quickReminder.errors.requestFailed', {
        status: params.status ?? 0,
      })
    case 'collections.errors.loadFailed':
      return t('collections.errors.loadFailed', {
        status: params.status ?? 0,
      })
    case 'collections.errors.collectionLoadFailed':
      return t('collections.errors.collectionLoadFailed', {
        status: params.status ?? 0,
      })
    case 'collections.createForm.errors.requestFailed':
      return t('collections.createForm.errors.requestFailed', {
        status: params.status ?? 0,
      })
    case 'collections.errors.remindersLoadFailed':
      return t('collections.errors.remindersLoadFailed', {
        status: params.status ?? 0,
      })
    case 'standardReminder.errors.requestFailed':
      return t('standardReminder.errors.requestFailed', {
        status: params.status ?? 0,
      })
    case 'collections.errors.reminderDeleteFailed':
      return t('collections.errors.reminderDeleteFailed', {
        status: params.status ?? 0,
      })
    default:
      return t(key)
  }
}

export function getTranslatedErrorMessage(
  error: unknown,
  t: TFunction,
  fallbackKey: StaticTranslationKey = 'auth.errors.unexpected',
): string {
  if (error instanceof TranslatedError) {
    return formatTranslatedError(t, error.key, error.params)
  }
  return error instanceof Error ? error.message : t(fallbackKey)
}

const API_URL = import.meta.env.VITE_API_URL?.replace(/\/+$/, '')

export function getApiUrl(): string {
  if (!API_URL) {
    throw new TranslatedError('auth.errors.missingApiUrl')
  }
  return API_URL
}

export async function isTurnstileFailureResponse(
  response: Response,
): Promise<boolean> {
  try {
    const body: unknown = await response.clone().json()
    return (
      typeof body === 'object' &&
      body !== null &&
      (body as Record<string, unknown>).code === 'TURNSTILE_VERIFICATION_FAILED'
    )
  } catch {
    return false
  }
}
