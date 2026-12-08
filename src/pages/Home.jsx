import { useEffect, useMemo, useState } from 'react'
import CeritaSection from '../components/home/CeritaSection'
import FeaturesSection from '../components/home/FeaturesSection'
import ImmersiveHero from '../components/immersive/ImmersiveHero'
import PortalTeaser from '../components/immersive/PortalTeaser'
import ScienceSection from '../components/home/ScienceSection'
import ScrollScene from '../components/immersive/ScrollScene'
import VideoSection from '../components/home/VideoSection'
import { usePageSceneSnap } from '../components/immersive/sceneSnap'
import { miniLemonApi } from '../lib/miniLemonApi'
import { CERITA_DECOR, FEATURES_DECOR, SCIENCE_DECOR, VIDEO_DECOR } from '../data/sceneDecor'

const DEFAULT_SECTIONS = [
  { slug: 'hero', visible: true, position: 1 },
  { slug: 'portal', visible: true, position: 2 },
  { slug: 'stories', visible: true, position: 3 },
  { slug: 'science', visible: true, position: 4 },
  { slug: 'videos', visible: true, position: 5 },
  { slug: 'features', visible: true, position: 6 },
]

function Home() {
  usePageSceneSnap()
  const [homepageSections, setHomepageSections] = useState(null)

  useEffect(() => {
    let active = true
    miniLemonApi.getHomepageSections()
      .then((response) => {
        if (active) setHomepageSections(Array.isArray(response?.data) ? response.data : [])
      })
      .catch(() => {
        // Jika konfigurasi belum bisa dibaca, gunakan urutan default.
        // Konten cerita/ilmu/video tetap mengambil data API dan akan menyembunyikan dirinya
        // sendiri jika data terbit tidak tersedia.
        if (active) setHomepageSections([])
      })
    return () => { active = false }
  }, [])

  const sections = useMemo(() => {
    const source = homepageSections?.length ? homepageSections : DEFAULT_SECTIONS
    return [...source].sort((a, b) => Number(a.position || 0) - Number(b.position || 0))
  }, [homepageSections])

  const renderSection = (section) => {
    if (section.visible === false) return null

    switch (section.slug) {
      case 'hero':
        return <div key="hero" className="relative isolate"><ImmersiveHero /></div>
      case 'portal':
        return <PortalTeaser key="portal" />
      case 'stories':
        return <ScrollScene key="stories" far decor={CERITA_DECOR}><CeritaSection /></ScrollScene>
      case 'science':
        return <ScrollScene key="science" decor={SCIENCE_DECOR}><ScienceSection /></ScrollScene>
      case 'videos':
        return <ScrollScene key="videos" decor={VIDEO_DECOR}><VideoSection /></ScrollScene>
      case 'features':
        return <ScrollScene key="features" decor={FEATURES_DECOR}><FeaturesSection /></ScrollScene>
      default:
        return null
    }
  }

  return <>{sections.map((section) => renderSection(section))}</>
}

export default Home
