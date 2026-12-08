import { Video } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import VideoPlayerModal from '../components/video/VideoPlayerModal'
import Badge from '../components/ui/Badge'
import Container from '../components/ui/Container'
import VideoCard from '../components/ui/VideoCard'
import { isVideoAvailable, mapApiVideo } from '../data/videos'
import { miniLemonApi } from '../lib/miniLemonApi'

const ALL = 'Semua'

function VideoPage() {
  const [category, setCategory] = useState(ALL)
  const [selected, setSelected] = useState(null)
  const [library, setLibrary] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  // Semua video berasal dari tabel `videos` (hanya yang berstatus terbit). Tidak ada data cadangan:
  // database kosong -> keadaan kosong; API gagal -> pesan galat.
  useEffect(() => {
    let active = true
    miniLemonApi.getVideos({ per_page: 50 })
      .then((response) => { if (active) { setLibrary((response?.data || []).map(mapApiVideo)); setLoadError('') } })
      .catch((error) => { if (active) setLoadError(error.message) })
    return () => { active = false }
  }, [reloadKey])

  // Perubahan dari admin (tambah/edit/terbit/hapus) ikut terbaca tanpa muat ulang manual:
  // data diambil lagi saat tab kembali aktif dan setiap 60 detik.
  useEffect(() => {
    const refresh = () => { if (document.visibilityState === 'visible') setReloadKey((n) => n + 1) }
    const timer = setInterval(refresh, 60000)
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('focus', refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [])

  const loading = library === null && !loadError
  const videos = useMemo(() => library ?? [], [library])

  const categories = useMemo(() => [ALL, ...new Set(videos.map((v) => v.category))], [videos])
  const visible = useMemo(
    () => (category === ALL ? videos : videos.filter((v) => v.category === category)),
    [category, videos],
  )

  const closePlayer = useCallback(() => setSelected(null), [])

  return (
    <>
      <section
        className="relative overflow-hidden bg-[#1b2690] bg-cover bg-center py-12 text-white sm:py-16"
        style={{ backgroundImage: 'url("/assets/backgrounds/video-cosmic.jpg")' }}
      >
        <Container className="flex flex-col items-center gap-4 text-center">
          <Badge>
            <Video size={16} />
            Video Pengetahuan
          </Badge>
          <h1 className="font-heading text-3xl font-semibold sm:text-4xl">
            Belajar sains lewat video seru
          </h1>
          <p className="max-w-xl text-sm text-white/80 sm:text-base">
            Pilih video, lalu tonton bersama si kecil.
          </p>
        </Container>
      </section>

      <section className="bg-cream-50 py-10 sm:py-14">
        <Container>
          {loading ? <p role="status" className="mb-6 text-sm text-ink-600">Memuat video…</p> : null}
          {loadError ? (
            <div role="alert" className="mb-6 flex flex-col items-start gap-3 rounded-xl bg-yellow-100 p-4 text-sm text-ink-900">
              <p>{loadError}</p>
              <button type="button" className="rounded-full bg-yellow-400 px-5 py-2 font-semibold text-navy-950" onClick={() => { setLoadError(''); setReloadKey((n) => n + 1) }}>Coba lagi</button>
            </div>
          ) : null}
          {library !== null && library.length === 0 ? (
            <div className="mb-6 flex flex-col items-center gap-2 rounded-[var(--radius-card)] bg-lavender-100 px-6 py-12 text-center">
              <h2 className="font-heading text-xl font-semibold text-navy-900">Belum ada video</h2>
              <p className="max-w-sm text-sm text-ink-600">Video akan muncul di sini setelah ditambahkan dan diterbitkan oleh admin.</p>
            </div>
          ) : null}
          <div
            role="group"
            aria-label="Filter kategori video"
            className="scrollbar-none -mx-5 mb-8 flex gap-2 overflow-x-auto px-5 pb-1 sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0"
          >
            {categories.map((name) => {
              const active = name === category
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(name)}
                  className={`shrink-0 rounded-[var(--radius-pill)] px-4 py-2 font-heading text-sm font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral-400 ${
                    active
                      ? 'bg-yellow-400 text-navy-950 shadow-[var(--shadow-button)]'
                      : 'bg-lavender-100 text-navy-900 hover:bg-lavender-400/30'
                  }`}
                >
                  {name}
                </button>
              )
            })}
          </div>

          <ul className="grid list-none grid-cols-1 gap-5 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((video) => (
              <li key={video.id} className="m-0">
                <VideoCard
                  video={video}
                  variant="grid"
                  unavailable={!isVideoAvailable(video)}
                  onSelect={setSelected}
                />
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <VideoPlayerModal video={selected} onClose={closePlayer} />
    </>
  )
}

export default VideoPage
