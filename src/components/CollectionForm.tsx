import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { getTranslatedErrorMessage, TranslatedError } from '../api'
import { createCollection, type CollectionItem } from '../collections'
import {
  formatLocalDateTimeMinute,
  getCurrentMinuteStartMs,
} from '../utils/localDateTime'

interface CollectionFormProps {
  onCancel: () => void
  onCreated: (collection: CollectionItem) => void
}

export default function CollectionForm({ onCancel, onCreated }: CollectionFormProps) {
  const { t } = useTranslation()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [scheduledAt, setScheduledAt] = useState('')
  const [minDateTime, setMinDateTime] = useState(() =>
    formatLocalDateTimeMinute(new Date()),
  )
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<unknown>(null)

  useEffect(() => {
    const interval = window.setInterval(() => {
      setMinDateTime(formatLocalDateTimeMinute(new Date()))
    }, 15_000)
    return () => window.clearInterval(interval)
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitError(null)

    const trimmedTitle = title.trim()
    if (!trimmedTitle) {
      setSubmitError(new TranslatedError('collections.createForm.errors.titleRequired'))
      return
    }

    if (!scheduledAt || Number.isNaN(new Date(scheduledAt).getTime())) {
      setSubmitError(
        new TranslatedError('collections.createForm.errors.scheduledAtRequired'),
      )
      return
    }

    if (new Date(scheduledAt).getTime() < getCurrentMinuteStartMs()) {
      setSubmitError(
        new TranslatedError('collections.createForm.errors.scheduledAtInPast'),
      )
      return
    }

    setIsSubmitting(true)
    try {
      const created = await createCollection({
        title: trimmedTitle,
        description: description.trim(),
        scheduledAt: new Date(scheduledAt).toISOString(),
      })
      onCreated(created)
    } catch (error: unknown) {
      setSubmitError(error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form
      className="mb-6 space-y-5 rounded-2xl border border-white/15 bg-slate-900/75 p-6 shadow-xl sm:p-8"
      onSubmit={handleSubmit}
    >
      <h2 className="text-xl font-semibold text-white">
        {t('collections.createForm.title')}
      </h2>

      <div>
        <label
          className="mb-1.5 block text-sm font-medium text-slate-200"
          htmlFor="collection-title"
        >
          {t('collections.createForm.fields.titleLabel')}
        </label>
        <input
          autoFocus
          className="w-full rounded-xl border border-white/15 bg-slate-800/80 px-4 py-3 text-base text-white placeholder:text-slate-400 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/30"
          id="collection-title"
          maxLength={100}
          onChange={(event) => setTitle(event.target.value)}
          required
          type="text"
          value={title}
        />
      </div>

      <div>
        <label
          className="mb-1.5 block text-sm font-medium text-slate-200"
          htmlFor="collection-description"
        >
          {t('collections.createForm.fields.descriptionLabel')}
        </label>
        <textarea
          className="w-full resize-y rounded-xl border border-white/15 bg-slate-800/80 px-4 py-3 text-base text-white placeholder:text-slate-400 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/30"
          id="collection-description"
          onChange={(event) => setDescription(event.target.value)}
          rows={4}
          value={description}
        />
      </div>

      <div>
        <label
          className="mb-1.5 block text-sm font-medium text-slate-200"
          htmlFor="collection-scheduled-at"
        >
          {t('collections.createForm.fields.scheduledAtLabel')}
        </label>
        <input
          className="w-full rounded-xl border border-white/15 bg-slate-800/80 px-4 py-3 text-base text-white outline-none [color-scheme:dark] focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/30"
          id="collection-scheduled-at"
          min={minDateTime}
          onChange={(event) => setScheduledAt(event.target.value)}
          required
          type="datetime-local"
          value={scheduledAt}
        />
      </div>

      {submitError !== null && (
        <p
          className="rounded-lg border border-red-300/30 bg-red-950/50 p-3 text-sm text-red-100"
          role="alert"
        >
          {getTranslatedErrorMessage(
            submitError,
            t,
            'collections.createForm.errors.unexpected',
          )}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
        <button
          className="cursor-pointer rounded-xl border border-white/20 bg-transparent px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isSubmitting}
          onClick={onCancel}
          type="button"
        >
          {t('collections.createForm.actions.cancel')}
        </button>

        <button
          className="cursor-pointer rounded-xl bg-indigo-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting
            ? t('collections.createForm.actions.submitting')
            : t('collections.createForm.actions.submit')}
        </button>
      </div>
    </form>
  )
}
