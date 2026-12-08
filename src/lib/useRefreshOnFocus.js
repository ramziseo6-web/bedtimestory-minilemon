import { useEffect, useRef } from 'react'

/**
 * Memanggil `refresh` saat tab/jendela kembali aktif dan setiap `intervalMs` (default 60 detik),
 * agar perubahan dari Dashboard Admin (tambah/edit/terbit/hapus) ikut terbaca di halaman publik
 * tanpa muat ulang manual. Hanya berjalan saat tab terlihat.
 */
export function useRefreshOnFocus(refresh, intervalMs = 60000) {
  // Browser sering memicu "focus" tepat saat halaman dibuka; jeda 1 detik mencegah muat ganda yang sia-sia.
  const lastRun = useRef(Date.now())
  useEffect(() => {
    const run = () => {
      if (document.visibilityState !== 'visible') return
      const now = Date.now()
      if (now - lastRun.current < 1000) return
      lastRun.current = now
      refresh()
    }
    const timer = setInterval(run, intervalMs)
    document.addEventListener('visibilitychange', run)
    window.addEventListener('focus', run)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', run)
      window.removeEventListener('focus', run)
    }
  }, [refresh, intervalMs])
}
