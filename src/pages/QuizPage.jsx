import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import QuizHero from '../components/quiz/QuizHero'
import QuizMap from '../components/quiz/QuizMap'
import QuizMission from '../components/quiz/QuizMission'
import QuizOutro from '../components/quiz/QuizOutro'
import ScrollProgress from '../components/scroll/ScrollProgress'
import { useScrollStory } from '../components/scroll/useScrollStory'
import { useQuizBank } from '../lib/useQuizBank'

/**
 * /quiz — the landing/explore page. Playing happens on /quiz/:categoryId so people
 * can browse the adventure first. `location.state.scrollTo` lets the result screen
 * send someone straight back to the planet map.
 */
function QuizPage() {
  const rootRef = useRef(null)
  const { state } = useLocation()
  const { categories, error, loading, reload } = useQuizBank({ autoRefresh: true })
  useScrollStory(rootRef)

  useEffect(() => {
    const target = state?.scrollTo && document.getElementById(state.scrollTo)
    if (target) {
      // wait a frame so the layout (and ScrollTrigger measurements) are settled
      const id = requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }))
      return () => cancelAnimationFrame(id)
    }
    window.scrollTo(0, 0)
    return undefined
  }, [state])

  return (
    <div ref={rootRef} className="fx-scope">
      <ScrollProgress />
      <QuizHero categories={categories ?? []} />
      {categories && categories.length > 0 ? (
        <>
          <QuizMap categories={categories} />
          <QuizMission categories={categories} />
        </>
      ) : (
        <section id="kategori" className="relative bg-[#1b2690] py-20 text-center text-white">
          <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-6">
            <h2 className="font-heading text-2xl font-semibold">
              {loading ? 'Memuat petualangan…' : error ? 'Quiz belum dapat dimuat' : 'Belum ada quiz'}
            </h2>
            <p role={error ? 'alert' : 'status'} className="text-sm text-white/80">
              {loading ? 'Sebentar ya, kami menyiapkan peta planetnya.' : error || 'Quiz akan muncul di sini setelah ditambahkan dan diterbitkan oleh admin.'}
            </p>
            {error ? <button type="button" onClick={reload} className="rounded-full bg-yellow-400 px-6 py-2.5 font-semibold text-navy-950">Coba lagi</button> : null}
          </div>
        </section>
      )}
      <QuizOutro />
    </div>
  )
}

export default QuizPage
