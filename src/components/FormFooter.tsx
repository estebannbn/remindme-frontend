import { useTranslation } from 'react-i18next'
import { getTranslatedErrorMessage, type StaticTranslationKey } from '../api'

interface FormFooterProps {
  submitError: unknown
  fallbackErrorKey: StaticTranslationKey
  isSubmitting: boolean
  cancelLabel: string
  submitLabel: string
  submittingLabel: string
  onCancel: () => void
}

export default function FormFooter({
  submitError,
  fallbackErrorKey,
  isSubmitting,
  cancelLabel,
  submitLabel,
  submittingLabel,
  onCancel,
}: FormFooterProps) {
  const { t } = useTranslation()

  return (
    <>
      {submitError !== null && (
        <p
          className="rounded-lg border border-red-300/30 bg-red-950/50 p-3 text-sm text-red-100"
          role="alert"
        >
          {getTranslatedErrorMessage(submitError, t, fallbackErrorKey)}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
        <button
          className="cursor-pointer rounded-xl border border-white/20 bg-transparent px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isSubmitting}
          onClick={onCancel}
          type="button"
        >
          {cancelLabel}
        </button>

        <button
          className="cursor-pointer rounded-xl bg-indigo-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? submittingLabel : submitLabel}
        </button>
      </div>
    </>
  )
}
