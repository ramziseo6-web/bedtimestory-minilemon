import { useCallback, useEffect, useState } from 'react'
import { BookX, ArrowLeft, BookOpen } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { useRefreshOnFocus } from '../lib/useRefreshOnFocus'
import Container from '../components/ui/Container'
import { miniLemonApi } from '../lib/miniLemonApi'

/** Halaman cerita (id "cerita-<id>"): info cerita + daftar episodenya. Dipakai juga untuk cerita yang belum punya episode. */
function StoryDetail({ storyId }) {
  const [story, setStory] = useState(null)
  const [episodes, setEpisodes] = useState([])
  const [loading, setLoading] = useState(true)
  const [missing, setMissing] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback((silent = false) => {
    if (!silent) { setLoading(true); setError('') }
    Promise.all([miniLemonApi.getStory(storyId), miniLemonApi.getEpisodes(storyId)])
      .then(([storyResponse, episodeResponse]) => {
        setStory(storyResponse?.data || storyResponse)
        setEpisodes(episodeResponse?.data || [])
        setMissing(false)
      })
      .catch((e) => {
        if (e.status === 404) { setStory(null); setMissing(true) }
        else if (!silent) setError('Cerita dari database belum dapat dimuat. Pastikan Backend API berjalan.')
      })
      .finally(() => setLoading(false))
  }, [storyId])
  useEffect(() => { load(false) }, [load])
  useRefreshOnFocus(useCallback(() => load(true), [load]))

  if (loading) return <section className="min-h-[60vh] bg-cream-50 py-20"><Container><p role="status">Memuat cerita dari database…</p></Container></section>

  if (story) {
    return (
      <section className="min-h-[60vh] bg-cream-50 py-12 sm:py-20">
        <Container className="max-w-3xl">
          <Link to="/cerita" className="mb-8 inline-flex items-center gap-2 font-semibold text-navy-900 hover:text-coral-500"><ArrowLeft size={18} /> Kembali ke semua cerita</Link>
          <article className="overflow-hidden rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-soft)]">
            {story.thumbnail ? (
              <img src={story.thumbnail} alt="" className="aspect-video w-full object-cover" />
            ) : (
              <div className="flex min-h-56 flex-col items-center justify-center gap-4 bg-gradient-to-br from-orange-400 to-yellow-300 px-6 py-12 text-center text-navy-950">
                <BookOpen size={52} aria-hidden="true" />
                <p className="font-semibold">{story.category?.name || 'Cerita'}</p>
              </div>
            )}
            <div className="p-6 sm:p-10">
              <h1 className="mb-3 font-heading text-2xl font-bold text-ink-900 sm:text-4xl">{story.title}</h1>
              <ul className="mb-5 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-sm font-medium text-ink-600">
                {story.category?.name ? <li>{story.category.name}</li> : null}
                {story.age_range ? <li>Usia {story.age_range}</li> : null}
                {story.duration ? <li>{story.duration} menit</li> : null}
                {story.value ? <li>Nilai: {story.value}</li> : null}
              </ul>
              <p className="whitespace-pre-line text-base leading-8 text-ink-600">{story.description}</p>

              <h2 className="mt-8 mb-3 font-heading text-xl font-semibold text-ink-900">Episode</h2>
              {episodes.length === 0 ? (
                <p className="rounded-xl bg-lavender-100 p-4 text-sm text-ink-700">Episode untuk cerita ini akan segera hadir.</p>
              ) : (
                <ol className="m-0 grid list-none gap-3 p-0">
                  {episodes.map((episode) => (
                    <li key={episode.id}>
                      <Link to={`/cerita/episode-${episode.id}`} className="flex items-center gap-4 rounded-xl bg-lavender-100 p-4 transition-colors hover:bg-lavender-400/30">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-yellow-400 font-heading font-bold text-navy-950">{episode.episode_number}</span>
                        <span className="flex min-w-0 flex-col">
                          <strong className="font-heading text-ink-900">{episode.title}</strong>
                          {episode.duration ? <small className="text-ink-600">{episode.duration} menit</small> : null}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </article>
        </Container>
      </section>
    )
  }

  return (
    <section className="flex min-h-[60vh] items-center bg-cream-50 py-20">
      <Container className="flex flex-col items-center gap-4 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-lavender-100 text-navy-900"><BookX size={26} aria-hidden="true" /></span>
        <h1 className="font-heading text-2xl font-semibold text-ink-900 sm:text-3xl">Cerita tidak ditemukan</h1>
        <p className="max-w-sm text-sm text-ink-600 sm:text-base">{error || (missing ? 'Cerita ini belum diterbitkan atau sudah dihapus.' : 'Yuk pilih cerita lain!')}</p>
        <Link to="/cerita" className="mt-2 inline-flex items-center justify-center rounded-[var(--radius-pill)] bg-yellow-400 px-6 py-3 font-heading text-base font-semibold text-navy-950">Lihat semua cerita</Link>
      </Container>
    </section>
  )
}

function CeritaDetailPage() {
  const { id } = useParams()
  if (id?.startsWith('cerita-')) return <StoryDetail key={id} storyId={id.slice('cerita-'.length)} />
  return <EpisodeDetail key={id} id={id} />
}

function EpisodeDetail({ id }) {
  const apiEpisodeId = id?.startsWith('episode-') ? id.slice('episode-'.length) : null
  const [episode, setEpisode] = useState(null)
  const [loading, setLoading] = useState(Boolean(apiEpisodeId))
  const [error, setError] = useState('')

  useEffect(() => {
    if (!apiEpisodeId) return
    let active = true
    miniLemonApi.getEpisode(apiEpisodeId)
      .then((response) => { if (active) setEpisode(response?.data || response) })
      .catch(() => { if (active) setError('Episode dari database belum dapat dimuat. Pastikan Backend API berjalan.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [apiEpisodeId])

  if (loading) return <section className="min-h-[60vh] bg-cream-50 py-20"><Container><p role="status">Memuat episode dari database…</p></Container></section>

  if (episode) {
    return (
      <section className="min-h-[60vh] bg-cream-50 py-12 sm:py-20">
        <Container className="max-w-3xl">
          <Link to="/cerita" className="mb-8 inline-flex items-center gap-2 font-semibold text-navy-900 hover:text-coral-500"><ArrowLeft size={18} /> Kembali ke semua cerita</Link>
          <article className="overflow-hidden rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-soft)]">
            {episode.thumbnail ? (
              <img src={episode.thumbnail} alt="" className="aspect-video w-full object-cover" />
            ) : (
              <div className="flex min-h-56 flex-col items-center justify-center gap-4 bg-gradient-to-br from-orange-400 to-yellow-300 px-6 py-12 text-center text-navy-950">
                <BookOpen size={52} aria-hidden="true" />
                <p className="font-semibold">Episode {episode.episode_number}</p>
              </div>
            )}
            <div className="p-6 sm:p-10">
              <h1 className="mb-4 font-heading text-2xl font-bold text-ink-900 sm:text-4xl">{episode.title}</h1>
              <p className="text-base leading-8 text-ink-600">{episode.description || 'Deskripsi episode belum tersedia.'}</p>
              {episode.video_url ? (
                <video className="mt-6 aspect-video w-full rounded-xl bg-black" src={episode.video_url} poster={episode.thumbnail || undefined} controls playsInline preload="metadata">
                  Browser kamu belum mendukung pemutar video.
                </video>
              ) : null}
              {episode.content ? <p className="mt-6 whitespace-pre-line text-base leading-8 text-ink-700">{episode.content}</p> : (
                !episode.video_url ? <p className="mt-6 rounded-xl bg-lavender-100 p-4 text-sm text-ink-700">Naskah dan video episode ini belum ditambahkan.</p> : null
              )}
              {episode.moral_message ? <p className="mt-6 rounded-xl bg-yellow-400/20 p-4 text-sm font-semibold text-ink-900">Pesan moral: {episode.moral_message}</p> : null}
              {episode.story_id ? <Link to={`/cerita/cerita-${episode.story_id}`} className="mt-8 inline-flex rounded-[var(--radius-pill)] bg-lavender-100 px-5 py-2.5 font-heading text-sm font-semibold text-navy-900 hover:bg-lavender-400/30">Lihat semua episode cerita ini</Link> : null}
            </div>
          </article>
        </Container>
      </section>
    )
  }

  return (
    <section className="flex min-h-[60vh] items-center bg-cream-50 py-20">
      <Container className="flex flex-col items-center gap-4 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-lavender-100 text-navy-900"><BookX size={26} aria-hidden="true" /></span>
        <h1 className="font-heading text-2xl font-semibold text-ink-900 sm:text-3xl">Cerita tidak ditemukan</h1>
        <p className="max-w-sm text-sm text-ink-600 sm:text-base">{error || 'Sepertinya cerita ini sudah pindah atau alamatnya keliru. Yuk pilih cerita lain!'}</p>
        <Link to="/cerita" className="mt-2 inline-flex items-center justify-center rounded-[var(--radius-pill)] bg-yellow-400 px-6 py-3 font-heading text-base font-semibold text-navy-950 shadow-[var(--shadow-button)]">Lihat semua cerita</Link>
      </Container>
    </section>
  )
}

export default CeritaDetailPage
