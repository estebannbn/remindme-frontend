import { useState } from 'react'
import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { TranslatedError } from '../api'
import { useAutoPageTitle } from '../hooks/useAutoPageTitle'
import { createStandardReminder, type StandardReminder } from '../reminders'
import FormFooter from './FormFooter'
import ReminderContentTitleFields from './ReminderContentTitleFields'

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

      <ReminderContentTitleFields
        content={content}
        contentLabel={t('standardReminder.fields.contentLabel')}
        contentPlaceholder={t('standardReminder.fields.contentPlaceholder')}
        contentRows={4}
        fetchingTitleLabel={t('standardReminder.fields.fetchingTitle')}
        idPrefix="standard-reminder"
        isFetchingTitle={isFetchingTitle}
        onContentChange={setContent}
        onTitleChange={handleTitleChange}
        title={title}
        titleLabel={t('standardReminder.fields.titleLabel')}
        titlePlaceholder={t('standardReminder.fields.titlePlaceholder')}
      />

      <FormFooter
        cancelLabel={t('standardReminder.actions.cancel')}
        fallbackErrorKey="standardReminder.errors.unexpected"
        isSubmitting={isSubmitting}
        onCancel={onCancel}
        submitError={submitError}
        submitLabel={t('standardReminder.actions.submit')}
        submittingLabel={t('standardReminder.actions.submitting')}
      />
    </form>
  )
}
