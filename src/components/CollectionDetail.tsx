import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getTranslatedErrorMessage } from '../api'
import {
  getCollectionById,
  getCollectionReminders,
  type CollectionItem,
  type CollectionReminder,
} from '../collections'
import { deleteReminder, extractSingleHttpUrl } from '../reminders'
import { formatCollectionDateTime } from '../utils/formatDateTime'
import StandardReminderForm from './StandardReminderForm'

interface CollectionDetailProps {
  collectionId: number
  onBack: () => void
}

export default function CollectionDetail({
  collectionId,
  onBack,
}: CollectionDetailProps) {
  const { t, i18n } = useTranslation()
  const [collection, setCollection] = useState<CollectionItem | null>(null)
  const [reminders, setReminders] = useState<CollectionReminder[]>([])
  const [isLoadingCollection, setIsLoadingCollection] = useState(true)
  const [isLoadingReminders, setIsLoadingReminders] = useState(true)
  const [collectionLoadError, setCollectionLoadError] = useState<unknown>(null)
  const [remindersLoadError, setRemindersLoadError] = useState<unknown>(null)
  const [deleteError, setDeleteError] = useState<unknown>(null)
  const [deletingReminderId, setDeletingReminderId] = useState<number | null>(null)
  const [isAddReminderOpen, setIsAddReminderOpen] = useState(false)
  const [reminderAdded, setReminderAdded] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    getCollectionById(collectionId, controller.signal)
      .then((item) => {
        if (controller.signal.aborted) return
        setCollection(item)
        setCollectionLoadError(null)
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setCollectionLoadError(error)
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoadingCollection(false)
        }
      })

    getCollectionReminders(collectionId, controller.signal)
      .then((items) => {
        if (controller.signal.aborted) return
        setReminders(items)
        setRemindersLoadError(null)
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setRemindersLoadError(error)
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoadingReminders(false)
        }
      })

    return () => controller.abort()
  }, [collectionId])

  async function handleDeleteReminder(reminderId: number) {
    setDeletingReminderId(reminderId)
    setDeleteError(null)

    try {
      await deleteReminder(reminderId)
      setReminders((current) => current.filter((reminder) => reminder.id !== reminderId))
    } catch (error) {
      setDeleteError(error)
    } finally {
      setDeletingReminderId(null)
    }
  }

  function handleReminderCreated(reminder: CollectionReminder) {
    setReminders((current) => [...current, reminder])
    setRemindersLoadError(null)
    setIsAddReminderOpen(false)
    setReminderAdded(true)
  }

  return (
    <section className="mx-auto w-full max-w-4xl text-left">
      <button
        className="mb-4 inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-indigo-300 hover:text-indigo-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
        onClick={onBack}
        type="button"
      >
        <span aria-hidden="true">&larr;</span>
        {t('collections.detail.backToList')}
      </button>

      {isLoadingCollection ? (
        <p className="py-8 text-center text-sm text-slate-300" role="status">
          {t('collections.loading')}
        </p>
      ) : collectionLoadError !== null ? (
        <p
          className="rounded-lg border border-red-300/30 bg-red-950/50 p-3 text-sm text-red-100"
          role="alert"
        >
          {getTranslatedErrorMessage(
            collectionLoadError,
            t,
            'collections.errors.unexpected',
          )}
        </p>
      ) : collection ? (
        <div className="rounded-2xl border border-white/15 bg-slate-900/75 p-6 shadow-2xl sm:p-8">
          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            {collection.title}
          </h1>

          <p className="mt-3 text-base text-slate-200">
            {collection.description.trim() || t('collections.detail.noDescription')}
          </p>

          <dl className="mt-6 grid gap-3 border-t border-white/10 pt-4 text-sm text-slate-300 sm:grid-cols-2">
            <div>
              <dt className="font-medium text-slate-400">
                {t('collections.detail.scheduledAtLabel')}
              </dt>
              <dd className="mt-0.5 text-white">
                {formatCollectionDateTime(
                  collection.scheduledAt,
                  i18n.resolvedLanguage,
                  t,
                )}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-slate-400">
                {t('collections.detail.createdAtLabel')}
              </dt>
              <dd className="mt-0.5 text-white">
                {formatCollectionDateTime(
                  collection.createdAt,
                  i18n.resolvedLanguage,
                  t,
                )}
              </dd>
            </div>
          </dl>
        </div>
      ) : null}

      <div className="mt-8">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold text-white">
            {t('collections.detail.remindersHeading')}
          </h2>
          {collection && (
            <button
              className="cursor-pointer rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
              onClick={() => {
                setIsAddReminderOpen((isOpen) => !isOpen)
                setReminderAdded(false)
              }}
              type="button"
            >
              {isAddReminderOpen
                ? t('common.close')
                : t('collections.detail.addReminder')}
            </button>
          )}
        </div>

        {reminderAdded && (
          <p
            className="mb-4 rounded-lg border border-emerald-300/30 bg-emerald-950/40 p-3 text-sm text-emerald-100"
            role="status"
          >
            {t('collections.detail.reminderAdded')}
          </p>
        )}

        {isAddReminderOpen && collection && (
          <StandardReminderForm
            collectionId={collectionId}
            onCancel={() => setIsAddReminderOpen(false)}
            onCreated={handleReminderCreated}
          />
        )}

        {remindersLoadError !== null && (
          <p
            className="mb-4 rounded-lg border border-red-300/30 bg-red-950/50 p-3 text-sm text-red-100"
            role="alert"
          >
            {getTranslatedErrorMessage(
              remindersLoadError,
              t,
              'collections.errors.unexpected',
            )}
          </p>
        )}

        {deleteError !== null && (
          <p
            className="mb-4 rounded-lg border border-red-300/30 bg-red-950/50 p-3 text-sm text-red-100"
            role="alert"
          >
            {getTranslatedErrorMessage(
              deleteError,
              t,
              'collections.errors.unexpected',
            )}
          </p>
        )}

        {isLoadingReminders ? (
          <p className="text-sm text-slate-300" role="status">
            {t('collections.detail.loadingReminders')}
          </p>
        ) : reminders.length === 0 ? (
          <div className="rounded-xl border border-white/15 bg-slate-900/60 p-6 text-center text-sm text-slate-300">
            {t('collections.detail.noReminders')}
          </div>
        ) : (
          <ul className="space-y-3">
            {reminders.map((reminder) => {
              const link = extractSingleHttpUrl(reminder.content)
              return (
                <li
                  key={reminder.id}
                  className="rounded-xl border border-white/15 bg-slate-900/75 p-4 shadow-md"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                      <h3 className="text-base font-medium text-white">
                        {reminder.title}
                      </h3>
                      {link ? (
                        <a
                          className="mt-1 inline-block break-all text-sm text-indigo-300 underline underline-offset-4 hover:text-indigo-200"
                          href={link}
                          rel="noopener noreferrer"
                          target="_blank"
                        >
                          {reminder.content}
                        </a>
                      ) : (
                        <p className="mt-1 whitespace-pre-wrap text-sm text-slate-300">
                          {reminder.content}
                        </p>
                      )}
                    </div>
                    <button
                      className="shrink-0 cursor-pointer rounded-lg border border-red-300/30 px-3 py-1.5 text-sm font-medium text-red-200 transition hover:bg-red-950/50 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-200"
                      disabled={deletingReminderId !== null}
                      onClick={() => handleDeleteReminder(reminder.id)}
                      type="button"
                    >
                      {deletingReminderId === reminder.id
                        ? t('collections.detail.deletingReminder')
                        : t('collections.detail.deleteReminder')}
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}
