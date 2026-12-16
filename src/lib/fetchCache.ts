'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { fetchStore as store } from './fetchCacheStore'

/**
 * Opening a list page again shows its last result straight away and refreshes it in the
 * background, instead of a spinner every time. Results are per login and live in memory.
 */

const keyFor = (key: string) =>
  `${typeof window !== 'undefined' ? localStorage.getItem('token') : ''}:${key}`

export function useCachedList<T>(key: string, fetcher: () => Promise<T[]>, onError?: (error: unknown) => void) {
  const k = keyFor(key)
  const [items, setItemsState] = useState<T[]>(() => (store.get(k) as T[] | undefined) ?? [])
  const [loading, setLoading] = useState(() => !store.has(k))
  const fetcherRef = useRef(fetcher)
  const errorRef = useRef(onError)
  fetcherRef.current = fetcher
  errorRef.current = onError

  const reload = useCallback(async () => {
    try {
      const result = await fetcherRef.current()
      const data = Array.isArray(result) ? result : []
      store.set(k, data)
      setItemsState(data)
    } catch (error) {
      errorRef.current?.(error)
    } finally {
      setLoading(false)
    }
  }, [k])

  // Same signature as a useState setter, so edits made on the page also update the cache.
  const setItems = useCallback(
    (next: T[] | ((prev: T[]) => T[])) => {
      setItemsState((prev) => {
        const value = typeof next === 'function' ? (next as (p: T[]) => T[])(prev) : next
        store.set(k, value)
        return value
      })
    },
    [k]
  )

  useEffect(() => {
    reload()
  }, [reload])

  return { items, setItems, loading, reload }
}
