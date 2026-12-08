import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { ILMU_BACKGROUND_STYLE } from '../../data/cosmicBackgrounds'
import { getCategory } from '../../data/ilmu'
import { TEASER_ILMU } from '../../data/stories'
import { miniLemonApi } from '../../lib/miniLemonApi'
import Container from '../ui/Container'

function ScienceSection() {
  const [categories, setCategories] = useState(null)

  useEffect(() => {
    let active = true
    miniLemonApi.getArticles({ per_page: 100 })
      .then((response) => {
        if (!active) return
        const articles = (response?.data || []).filter((article) =>
          article?.status === 'published' && article?.title?.trim() && article?.category,
        )
        const available = [...new Set(articles.map((article) => article.category))]
        setCategories(available.map((id) => {
          const definition = getCategory(id)
          const categoryArticles = articles.filter((article) => article.category === id)
          const image = categoryArticles.find((article) => typeof article.thumbnail === 'string' && article.thumbnail.trim())?.thumbnail || null
          // Kategori hanya ditampilkan jika ada artikel terbit dan cover valid di database.
          return definition && image ? { ...definition, image, count: categoryArticles.length } : null
        }).filter(Boolean))
      })
      .catch(() => { if (active) setCategories([]) })
    return () => { active = false }
  }, [])

  // Jangan tampilkan bagian ilmu jika API gagal atau belum ada artikel terbit.
  if (!categories?.length) return null

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="bg-[#1b2690] bg-cover bg-center py-14 sm:py-16"
      style={ILMU_BACKGROUND_STYLE}
    >
      <Container>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-center lg:gap-8">
          <div className="text-center lg:text-left">
            <h2 className="sr-only">Ilmu Pengetahuan</h2>
            <Link
              to="/ilmu"
              aria-label="Jelajahi semua — Ilmu Pengetahuan"
              className="mx-auto block w-full max-w-[17.5rem] transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mint-400 lg:mx-0"
            >
              <img src={TEASER_ILMU.src} width={TEASER_ILMU.width} height={TEASER_ILMU.height} alt="" decoding="async" draggable="false" className="block h-auto w-full select-none drop-shadow-[0_16px_24px_rgba(10,15,43,0.25)]" />
            </Link>
          </div>

          <ul className="scrollbar-none -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:gap-4 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-3 lg:overflow-visible lg:px-0 lg:pb-0">
            {categories.map((category) => (
              <li key={category.id} className="w-[10.5rem] shrink-0 snap-start sm:w-[12rem] lg:w-auto lg:shrink">
                <motion.div whileHover={{ y: -4 }} transition={{ type: 'spring', stiffness: 300, damping: 22 }}>
                  <Link to={`/ilmu?category=${encodeURIComponent(category.id)}`} aria-label={`Lihat materi ${category.label}`} className="block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-400">
                    <img src={category.image} alt={category.label} loading="lazy" decoding="async" draggable="false" className="block aspect-[360/533] h-auto w-full rounded-2xl object-cover" onError={() => setCategories((current) => (current || []).filter((item) => item.id !== category.id))} />
                    <span className="sr-only">{category.count} materi tersedia</span>
                  </Link>
                </motion.div>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </motion.section>
  )
}

export default ScienceSection
