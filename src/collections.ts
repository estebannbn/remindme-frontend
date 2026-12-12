import { getApiUrl, TranslatedError } from './api'

export interface CollectionItem {
  id: number
  title: string
  description: string
  scheduledAt: string
  userId: number
  createdAt: string
  updatedAt: string
}

export interface CollectionReminder {
  id: number
  title: string
  content: string
  collectionId: number | null
  createdAt: string
}

export type CollectionSortOrder = 'newest' | 'oldest'

export interface CreateCollectionInput {
  title: string
  description: string
  scheduledAt: string
}

function isCollectionItem(value: unknown): value is CollectionItem {
  if (typeof value !== 'object' || value === null) return false

  const item = value as Record<string, unknown>
  return (
    typeof item.id === 'number' &&
    typeof item.title === 'string' &&
    typeof item.description === 'string' &&
    typeof item.scheduledAt === 'string' &&
    typeof item.userId === 'number' &&
    typeof item.createdAt === 'string' &&
    typeof item.updatedAt === 'string'
  )
}

function isCollectionReminder(value: unknown): value is CollectionReminder {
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

export async function getMyCollections(
  sort: CollectionSortOrder,
  signal?: AbortSignal,
): Promise<CollectionItem[]> {
  const response = await fetch(
    `${getApiUrl()}/collections?sort=${encodeURIComponent(sort)}`,
    {
      credentials: 'include',
      signal,
    },
  )

  if (!response.ok) {
    if (response.status === 401) {
      throw new TranslatedError('collections.errors.unauthorized')
    }
    throw new TranslatedError('collections.errors.loadFailed', {
      status: response.status,
    })
  }

  const result: unknown = await response.json()
  if (!Array.isArray(result) || !result.every(isCollectionItem)) {
    throw new TranslatedError('collections.errors.invalidResponse')
  }

  return result
}

export async function createCollection(
  input: CreateCollectionInput,
): Promise<CollectionItem> {
  const response = await fetch(`${getApiUrl()}/collections`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      title: input.title.trim(),
      description: input.description.trim(),
      scheduledAt: input.scheduledAt,
    }),
  })

  if (!response.ok) {
    if (response.status === 401) {
      throw new TranslatedError('collections.errors.unauthorized')
    }
    if (response.status === 409) {
      throw new TranslatedError('collections.createForm.errors.alreadyExists')
    }
    if (response.status === 400) {
      throw new TranslatedError('collections.createForm.errors.invalidInput')
    }
    throw new TranslatedError('collections.createForm.errors.requestFailed', {
      status: response.status,
    })
  }

  const result: unknown = await response.json()
  if (!isCollectionItem(result)) {
    throw new TranslatedError('collections.createForm.errors.invalidResponse')
  }

  return result
}

export async function getCollectionById(
  collectionId: number,
  signal?: AbortSignal,
): Promise<CollectionItem> {
  const response = await fetch(`${getApiUrl()}/collections/${collectionId}`, {
    credentials: 'include',
    signal,
  })

  if (!response.ok) {
    if (response.status === 401) {
      throw new TranslatedError('collections.errors.unauthorized')
    }
    throw new TranslatedError('collections.errors.collectionLoadFailed', {
      status: response.status,
    })
  }

  const result: unknown = await response.json()
  if (!isCollectionItem(result)) {
    throw new TranslatedError('collections.errors.invalidResponse')
  }

  return result
}

export async function getCollectionReminders(
  collectionId: number,
  signal?: AbortSignal,
): Promise<CollectionReminder[]> {
  const response = await fetch(`${getApiUrl()}/reminders/${collectionId}`, {
    credentials: 'include',
    signal,
  })

  if (!response.ok) {
    throw new TranslatedError('collections.errors.remindersLoadFailed', {
      status: response.status,
    })
  }

  const result: unknown = await response.json()
  if (!Array.isArray(result) || !result.every(isCollectionReminder)) {
    throw new TranslatedError('collections.errors.invalidRemindersResponse')
  }

  return result
}
