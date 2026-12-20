import { useState } from 'react'
import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { getTranslatedErrorMessage, TranslatedError } from '../api'
import { useAutoPageTitle } from '../hooks/useAutoPageTitle'
import {
  createStandardReminder,
  MAX_REMINDER_TITLE_LENGTH,
  type StandardReminder,
} from '../reminders'

interface StandardReminderFormProps {
  collectionId: number
  onCancel: () => void
  onCreated: (reminder: StandardReminder) => void
}

export default function StandardReminderForm({
  collectionId,
  onCancel,
  onCreated,
}: StandardReminderFormProps) {
  const { t } = useTranslation()
  const [content, setContent] = useState('')
  const { title, isFetchingTitle, handleTitleChange } = useAutoPageTitle(content)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<unknown>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitError(null)

    const trimmedContent = content.trim()
    if (!trimmedContent) {
      setSubmitError(new TranslatedError('standardReminder.errors.contentRequired'))
      return
    }

    const trimmedTitle = title.trim()
    if (!trimmedTitle) {
      setSubmitError(new TranslatedError('standardReminder.errors.titleRequired'))
      return
    }

    setIsSubmitting(true)
    try {
      const created = await createStandardReminder(collectionId, {
        title: trimmedTitle,
        content: trimmedContent,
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
      className="mb-4 space-y-5 rounded-2xl border border-white/15 bg-slate-900/75 p-6 shadow-xl sm:p-8"
      onSubmit={handleSubmit}
    >
      <h3 className="text-lg font-semibold text-white">
        {t('standardReminder.title')}
      </h3>

      <div>
        <label className="sr-only" htmlFor="standard-reminder-content">
          {t('standardReminder.fields.contentLabel')}
        </label>
        <textarea
          autoFocus
          className="w-full resize-y rounded-xl border border-white/15 bg-slate-800/80 px-4 py-3 text-base text-white placeholder:text-slate-400 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/30"
          id="standard-reminder-content"
          onChange={(event) => setContent(event.target.value)}
          placeholder={t('standardReminder.fields.contentPlaceholder')}
          required
          rows={4}
          value={content}
        />
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label
            className="block text-sm font-medium text-slate-200"
            htmlFor="standard-reminder-title"
          >
            {t('standardReminder.fields.titleLabel')}
          </label>
          {isFetchingTitle && (
            <span className="text-xs text-indigo-300" role="status">
              {t('standardReminder.fields.fetchingTitle')}
            </span>
          )}
        </div>
        <input
          className="w-full rounded-xl border border-white/15 bg-slate-800/80 px-4 py-3 text-base text-white placeholder:text-slate-400 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/30"
          id="standard-reminder-title"
          maxLength={MAX_REMINDER_TITLE_LENGTH}
          onChange={(event) => handleTitleChange(event.target.value)}
          placeholder={t('standardReminder.fields.titlePlaceholder')}
          required
          type="text"
          value={title}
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
            'standardReminder.errors.unexpected',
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
          {t('standardReminder.actions.cancel')}
        </button>

        <button
          className="cursor-pointer rounded-xl bg-indigo-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting
            ? t('standardReminder.actions.submitting')
            : t('standardReminder.actions.submit')}
        </button>
      </div>
    </form>
  )
}
