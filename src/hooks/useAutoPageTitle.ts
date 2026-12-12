import { useEffect, useState } from 'react'
import { extractSingleHttpUrl, fetchPageTitle } from '../reminders'

export function useAutoPageTitle(content: string) {
  const [title, setTitle] = useState('')
  const [isTitleManuallyEdited, setIsTitleManuallyEdited] = useState(false)
  const [fetchingUrl, setFetchingUrl] = useState<string | null>(null)

  const detectedUrl = isTitleManuallyEdited ? null : extractSingleHttpUrl(content)
  const isFetchingTitle = detectedUrl !== null && fetchingUrl === detectedUrl

  useEffect(() => {
    if (!detectedUrl) return

    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      setFetchingUrl(detectedUrl)
      fetchPageTitle(detectedUrl, controller.signal)
        .then((pageTitle) => {
          if (controller.signal.aborted || !pageTitle) return
          setTitle(pageTitle)
        })
        .catch(() => undefined)
        .finally(() => {
          setFetchingUrl((current) => (current === detectedUrl ? null : current))
        })
    }, 400)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [detectedUrl])

  function handleTitleChange(value: string) {
    setTitle(value)
    setIsTitleManuallyEdited(value.trim().length > 0)
  }

  function resetTitle() {
    setTitle('')
    setIsTitleManuallyEdited(false)
    setFetchingUrl(null)
  }

  return {
    title,
    isFetchingTitle,
    handleTitleChange,
    resetTitle,
  }
}
