import { useCallback, useEffect, useState } from 'react'
import { mapQuizCategories } from '../data/quiz'
import { miniLemonApi } from './miniLemonApi'
import { useRefreshOnFocus } from './useRefreshOnFocus'

/**
 * Memuat bank soal dari database (GET /api/quiz).
 * categories: null = memuat, [] = belum ada quiz terbit. error terisi bila API gagal.
 * autoRefresh: segarkan diam-diam saat tab aktif lagi / tiap 60 dtk (dipakai di peta /quiz,
 * TIDAK di halaman bermain agar soal yang sedang dikerjakan tidak berubah di tengah jalan).
 */
export function useQuizBank({ autoRefresh = false } = {}) {
  const [categories, setCategories] = useState(null)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const fetchBank = useCallback((silent) => miniLemonApi.getQuiz()
    .then((response) => { setCategories(mapQuizCategories(response?.data)); setError('') })
    .catch((e) => { if (!silent) setError(e.message) }), [])

  useEffect(() => { fetchBank(false) }, [fetchBank, reloadKey])
  useRefreshOnFocus(useCallback(() => { if (autoRefresh) fetchBank(true) }, [autoRefresh, fetchBank]))

  const reload = useCallback(() => { setError(''); setCategories(null); setReloadKey((n) => n + 1) }, [])
  return { categories, error, loading: categories === null && !error, reload }
}
