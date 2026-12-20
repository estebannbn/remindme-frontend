import { MAX_REMINDER_TITLE_LENGTH } from '../reminders'

interface ReminderContentTitleFieldsProps {
  idPrefix: string
  content: string
  onContentChange: (value: string) => void
  contentLabel: string
  contentPlaceholder: string
  contentRows?: number
  title: string
  onTitleChange: (value: string) => void
  titleLabel: string
  titlePlaceholder: string
  isFetchingTitle: boolean
  fetchingTitleLabel: string
}

export default function ReminderContentTitleFields({
  idPrefix,
  content,
  onContentChange,
  contentLabel,
  contentPlaceholder,
  contentRows = 5,
  title,
  onTitleChange,
  titleLabel,
  titlePlaceholder,
  isFetchingTitle,
  fetchingTitleLabel,
}: ReminderContentTitleFieldsProps) {
  const contentId = `${idPrefix}-content`
  const titleId = `${idPrefix}-title`

  return (
    <>
      <div>
        <label className="sr-only" htmlFor={contentId}>
          {contentLabel}
        </label>
        <textarea
          autoFocus
          className="w-full resize-y rounded-xl border border-white/15 bg-slate-800/80 px-4 py-3 text-base text-white placeholder:text-slate-400 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/30"
          id={contentId}
          onChange={(event) => onContentChange(event.target.value)}
          placeholder={contentPlaceholder}
          required
          rows={contentRows}
          value={content}
        />
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label
            className="block text-sm font-medium text-slate-200"
            htmlFor={titleId}
          >
            {titleLabel}
          </label>
          {isFetchingTitle && (
            <span className="text-xs text-indigo-300" role="status">
              {fetchingTitleLabel}
            </span>
          )}
        </div>
        <input
          className="w-full rounded-xl border border-white/15 bg-slate-800/80 px-4 py-3 text-base text-white placeholder:text-slate-400 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/30"
          id={titleId}
          maxLength={MAX_REMINDER_TITLE_LENGTH}
          onChange={(event) => onTitleChange(event.target.value)}
          placeholder={titlePlaceholder}
          required
          type="text"
          value={title}
        />
      </div>
    </>
  )
}
