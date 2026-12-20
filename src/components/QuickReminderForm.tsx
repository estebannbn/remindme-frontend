import { useState } from 'react'
import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { TranslatedError } from '../api'
import type { AuthUser } from '../auth'
import { useAutoPageTitle } from '../hooks/useAutoPageTitle'
import { useMinLocalDateTime } from '../hooks/useMinLocalDateTime'
import { getCurrentMinuteStartMs } from '../utils/localDateTime'
import { createQuickReminder, type QuickReminder } from '../reminders'
import FormFooter from './FormFooter'
import ReminderContentTitleFields from './ReminderContentTitleFields'
import TurnstileWidget from './TurnstileWidget'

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
  const minDateTime = useMinLocalDateTime()
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null)
  const [turnstileResetKey, setTurnstileResetKey] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<unknown>(null)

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

    if (!user && !turnstileToken) {
      setSubmitError(new TranslatedError('turnstile.errors.required'))
      return
    }

    setIsSubmitting(true)
    try {
      const created = await createQuickReminder({
        title: trimmedTitle,
        content: trimmedContent,
        scheduledAt: parsedDate.toISOString(),
        quickReminderEmail: effectiveEmail,
        turnstileToken: user ? undefined : (turnstileToken ?? undefined),
      })
      onCreated(created)
    } catch (error: unknown) {
      setSubmitError(error)
      if (!user) {
        setTurnstileToken(null)
        setTurnstileResetKey((prev) => prev + 1)
      }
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
        <ReminderContentTitleFields
          content={content}
          contentLabel={t('quickReminder.fields.contentLabel')}
          contentPlaceholder={t('quickReminder.fields.contentPlaceholder')}
          contentRows={5}
          fetchingTitleLabel={t('quickReminder.fields.fetchingTitle')}
          idPrefix="quick-reminder"
          isFetchingTitle={isFetchingTitle}
          onContentChange={setContent}
          onTitleChange={handleTitleChange}
          title={title}
          titleLabel={t('quickReminder.fields.titleLabel')}
          titlePlaceholder={t('quickReminder.fields.titlePlaceholder')}
        />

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

        {!user && (
          <TurnstileWidget
            action="quick_reminder"
            onTokenChange={setTurnstileToken}
            resetKey={turnstileResetKey}
            theme="dark"
          />
        )}

        <FormFooter
          cancelLabel={t('quickReminder.actions.cancel')}
          fallbackErrorKey="quickReminder.errors.unexpected"
          isSubmitting={isSubmitting}
          onCancel={onCancel}
          submitError={submitError}
          submitLabel={t('quickReminder.actions.submit')}
          submittingLabel={t('quickReminder.actions.submitting')}
        />
      </form>
    </section>
  )
}
