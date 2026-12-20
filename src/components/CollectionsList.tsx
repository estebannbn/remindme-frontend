import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getTranslatedErrorMessage } from '../api'
import {
  getMyCollections,
  type CollectionItem,
  type CollectionSortOrder,
} from '../collections'
import { formatCollectionDateTime } from '../utils/formatDateTime'
import CollectionForm from './CollectionForm'

interface CollectionsListProps {
  onBackHome: () => void
  onSelectCollection: (collection: CollectionItem) => void
}

export default function CollectionsList({
  onBackHome,
  onSelectCollection,
}: CollectionsListProps) {
  const { t, i18n } = useTranslation()
  const [collections, setCollections] = useState<CollectionItem[]>([])
  const [sortOrder, setSortOrder] = useState<CollectionSortOrder>('newest')
  const [filterText, setFilterText] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<unknown>(null)
  const [isCreateFormOpen, setIsCreateFormOpen] = useState(false)
  const [collectionCreated, setCollectionCreated] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    getMyCollections(sortOrder, controller.signal)
      .then((items) => {
        if (controller.signal.aborted) return
        setCollections(items)
        setLoadError(null)
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setLoadError(error)
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      })

    return () => controller.abort()
  }, [sortOrder])

  function handleSortChange(value: string) {
    const nextSort: CollectionSortOrder = value === 'oldest' ? 'oldest' : 'newest'
    if (nextSort === sortOrder) return
    setIsLoading(true)
    setLoadError(null)
    setSortOrder(nextSort)
  }

  function handleCollectionCreated(collection: CollectionItem) {
    setCollections((current) =>
      sortOrder === 'newest' ? [collection, ...current] : [...current, collection],
    )
    setLoadError(null)
    setIsCreateFormOpen(false)
    setCollectionCreated(true)
  }

  const normalizedFilter = filterText.trim().toLowerCase()
  const visibleCollections = normalizedFilter
    ? collections.filter(
      (collection) =>
        collection.title.toLowerCase().includes(normalizedFilter) ||
        collection.description.toLowerCase().includes(normalizedFilter),
    )
    : collections

  return (
    <section className="mx-auto w-full max-w-4xl text-left">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            className="mb-2 inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-indigo-300 hover:text-indigo-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
            onClick={onBackHome}
            type="button"
          >
            <span aria-hidden="true">&larr;</span>
            {t('common.back')}
          </button>
          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            {t('collections.title')}
          </h1>
        </div>

        <button
          className="cursor-pointer rounded-xl bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
          onClick={() => {
            setIsCreateFormOpen((isOpen) => !isOpen)
            setCollectionCreated(false)
          }}
          type="button"
        >
          {isCreateFormOpen ? t('common.close') : t('collections.create')}
        </button>
      </div>

      {isCreateFormOpen && (
        <CollectionForm
          onCancel={() => setIsCreateFormOpen(false)}
          onCreated={handleCollectionCreated}
        />
      )}

      {collectionCreated && (
        <p
          className="mb-6 rounded-lg border border-emerald-300/30 bg-emerald-950/40 p-3 text-sm text-emerald-100"
          role="status"
        >
          {t('collections.createForm.created')}
        </p>
      )}

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
        <label className="flex items-center gap-2 text-sm font-medium text-slate-200">
          <span>{t('collections.sortByLabel')}</span>
          <select
            className="cursor-pointer rounded-lg border border-white/15 bg-slate-900/80 px-3 py-2 text-sm text-white outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/30"
            onChange={(event) => handleSortChange(event.target.value)}
            value={sortOrder}
          >
            <option value="newest">{t('collections.sortNewest')}</option>
            <option value="oldest">{t('collections.sortOldest')}</option>
          </select>
        </label>

        <label className="flex flex-1 items-center gap-2 text-sm font-medium text-slate-200 sm:max-w-xs">
          <span>{t('collections.filterLabel')}</span>
          <input
            className="w-full rounded-lg border border-white/15 bg-slate-900/80 px-3 py-2 text-sm font-normal text-white placeholder:text-slate-400 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/30"
            onChange={(event) => setFilterText(event.target.value)}
            placeholder={t('collections.filterPlaceholder')}
            type="search"
            value={filterText}
          />
        </label>
      </div>

      {loadError !== null && (
        <p
          className="mb-6 rounded-lg border border-red-300/30 bg-red-950/50 p-3 text-sm text-red-100"
          role="alert"
        >
          {getTranslatedErrorMessage(loadError, t, 'collections.errors.unexpected')}
        </p>
      )}

      {isLoading ? (
        <p className="py-8 text-center text-sm text-slate-300" role="status">
          {t('collections.loading')}
        </p>
      ) : visibleCollections.length === 0 ? (
        <div className="rounded-xl border border-white/15 bg-slate-900/60 p-8 text-center text-sm text-slate-300">
          {collections.length === 0
            ? t('collections.empty')
            : t('collections.emptyFiltered')}
        </div>
      ) : (
        <ul className="space-y-3">
          {visibleCollections.map((collection) => (
            <li key={collection.id}>
              <button
                className="flex w-full cursor-pointer flex-col items-start justify-between gap-2 rounded-xl border border-white/15 bg-slate-900/75 px-6 py-4 text-left shadow-md transition hover:border-indigo-400/60 hover:bg-slate-800/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300 sm:flex-row sm:items-center"
                onClick={() => onSelectCollection(collection)}
                type="button"
              >
                <span className="text-base font-medium text-white sm:text-lg">
                  {collection.title}
                </span>
                <span className="shrink-0 text-sm text-slate-300">
                  {formatCollectionDateTime(
                    collection.scheduledAt,
                    i18n.resolvedLanguage,
                    t,
                  )}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
