import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { getTranslatedErrorMessage, TranslatedError } from '../api'
import type { AuthUser } from '../auth'
import { useAutoPageTitle } from '../hooks/useAutoPageTitle'
import {
  formatLocalDateTimeMinute,
  getCurrentMinuteStartMs,
} from '../utils/localDateTime'
import {
  createQuickReminder,
  MAX_REMINDER_TITLE_LENGTH,
  type QuickReminder,
} from '../reminders'

interface QuickReminderFormProps {
  user: AuthUser | null
  onCancel: () => void
  onCreated: (reminder: QuickReminder) => void
}

export default function QuickReminderForm({
  user,
  onCancel,
  onCreated,
}: QuickReminderFormProps) {
  const { t } = useTranslation()
  const [content, setContent] = useState('')
  const { title, isFetchingTitle, handleTitleChange } = useAutoPageTitle(content)
  const [destinationEmail, setDestinationEmail] = useState('')
  const [scheduledAt, setScheduledAt] = useState('')
  const [minDateTime, setMinDateTime] = useState(() =>
    formatLocalDateTimeMinute(new Date()),
  )
  const [isHumanConfirmed, setIsHumanConfirmed] = useState(false)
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

    const trimmedContent = content.trim()
    if (!trimmedContent) {
      setSubmitError(new TranslatedError('quickReminder.errors.contentRequired'))
      return
    }

    const trimmedTitle = title.trim()
    if (!trimmedTitle) {
      setSubmitError(new TranslatedError('quickReminder.errors.titleRequired'))
      return
    }

    const effectiveEmail = (user ? user.email : destinationEmail).trim()
    if (!effectiveEmail) {
      setSubmitError(new TranslatedError('quickReminder.errors.emailRequired'))
      return
    }

    const parsedDate = scheduledAt ? new Date(scheduledAt) : null
    if (!parsedDate || Number.isNaN(parsedDate.getTime())) {
      setSubmitError(new TranslatedError('quickReminder.errors.scheduledAtRequired'))
      return
    }

    if (parsedDate.getTime() < getCurrentMinuteStartMs()) {
      setSubmitError(new TranslatedError('quickReminder.errors.scheduledAtInPast'))
      return
    }

    if (!isHumanConfirmed) {
      setSubmitError(new TranslatedError('quickReminder.errors.robotCheckRequired'))
      return
    }

    setIsSubmitting(true)
    try {
      const created = await createQuickReminder({
        title: trimmedTitle,
        content: trimmedContent,
        scheduledAt: parsedDate.toISOString(),
        quickReminderEmail: effectiveEmail,
      })
      onCreated(created)
    } catch (error: unknown) {
      setSubmitError(error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="mx-auto w-full max-w-xl text-left">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
        {t('quickReminder.title')}
      </h1>

      <form
        className="space-y-5 rounded-2xl border border-white/15 bg-slate-900/75 p-6 shadow-2xl sm:p-8"
        onSubmit={handleSubmit}
      >
        <div>
          <label className="sr-only" htmlFor="quick-reminder-content">
            {t('quickReminder.fields.contentLabel')}
          </label>
          <textarea
            autoFocus
            className="w-full resize-y rounded-xl border border-white/15 bg-slate-800/80 px-4 py-3 text-base text-white placeholder:text-slate-400 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/30"
            id="quick-reminder-content"
            onChange={(event) => setContent(event.target.value)}
            placeholder={t('quickReminder.fields.contentPlaceholder')}
            required
            rows={5}
            value={content}
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label
              className="block text-sm font-medium text-slate-200"
              htmlFor="quick-reminder-title"
            >
              {t('quickReminder.fields.titleLabel')}
            </label>
            {isFetchingTitle && (
              <span className="text-xs text-indigo-300" role="status">
                {t('quickReminder.fields.fetchingTitle')}
              </span>
            )}
          </div>
          <input
            className="w-full rounded-xl border border-white/15 bg-slate-800/80 px-4 py-3 text-base text-white placeholder:text-slate-400 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/30"
            id="quick-reminder-title"
            maxLength={MAX_REMINDER_TITLE_LENGTH}
            onChange={(event) => handleTitleChange(event.target.value)}
            placeholder={t('quickReminder.fields.titlePlaceholder')}
            required
            type="text"
            value={title}
          />
        </div>

        {!user && (
          <div>
            <label className="sr-only" htmlFor="quick-reminder-email">
              {t('quickReminder.fields.emailLabel')}
            </label>
            <input
              autoComplete="email"
              className="w-full rounded-xl border border-white/15 bg-slate-800/80 px-4 py-3 text-base text-white placeholder:text-slate-400 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/30"
              id="quick-reminder-email"
              onChange={(event) => setDestinationEmail(event.target.value)}
              placeholder={t('quickReminder.fields.emailPlaceholder')}
              required
              type="email"
              value={destinationEmail}
            />
          </div>
        )}

        <div>
          <label
            className="mb-1.5 block text-sm font-medium text-slate-200"
            htmlFor="quick-reminder-scheduled-at"
          >
            {t('quickReminder.fields.scheduledAtLabel')}
          </label>
          <input
            className="w-full rounded-xl border border-white/15 bg-slate-800/80 px-4 py-3 text-base text-white outline-none [color-scheme:dark] focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/30"
            id="quick-reminder-scheduled-at"
            min={minDateTime}
            onChange={(event) => setScheduledAt(event.target.value)}
            required
            type="datetime-local"
            value={scheduledAt}
          />
        </div>

        <label
          className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/15 bg-slate-800/60 px-4 py-3 text-sm font-medium text-slate-100 select-none hover:bg-slate-800"
          htmlFor="quick-reminder-not-a-robot"
        >
          <input
            checked={isHumanConfirmed}
            className="h-4 w-4 cursor-pointer rounded border-white/30 accent-indigo-500"
            id="quick-reminder-not-a-robot"
            onChange={(event) => setIsHumanConfirmed(event.target.checked)}
            required
            type="checkbox"
          />
          <span>{t('quickReminder.fields.notARobot')}</span>
        </label>

        {submitError !== null && (
          <p
            className="rounded-lg border border-red-300/30 bg-red-950/50 p-3 text-sm text-red-100"
            role="alert"
          >
            {getTranslatedErrorMessage(
              submitError,
              t,
              'quickReminder.errors.unexpected',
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
            {t('quickReminder.actions.cancel')}
          </button>

          <button
            className="cursor-pointer rounded-xl bg-indigo-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting
              ? t('quickReminder.actions.submitting')
              : t('quickReminder.actions.submit')}
          </button>
        </div>
      </form>
    </section>
  )
}
