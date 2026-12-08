import { BookOpen } from 'lucide-react'
import { miniLemonApi } from './miniLemonApi'
import { registerCategories } from '../data/cerita'

/**
 * Memuat cerita berstatus terbit beserta episodenya dari database dan memetakannya ke kartu.
 * Dipakai oleh halaman /cerita dan carousel cerita di Beranda.
 *  - Setiap EPISODE menjadi satu kartu (id "episode-<id>").
 *  - Cerita yang belum punya episode tetap tampil sebagai satu kartu cerita (id "cerita-<id>")
 *    supaya cerita baru dari admin langsung terlihat dan bisa dibuka.
 * Tidak ada data cadangan: database kosong -> [], API gagal -> melempar error.
 */
export async function fetchEpisodeCards() {
  const response = await miniLemonApi.getStories({ per_page: 50 })
  const series = (response?.data || []).filter((item) => item?.title?.trim())
  const groups = await Promise.all(series.map(async (seriesItem, seriesIndex) => {
    const episodeResponse = await miniLemonApi.getEpisodes(seriesItem.id)
    const episodes = (episodeResponse?.data || []).filter((item) => item?.title?.trim())
    const isNabi = seriesItem.category?.slug === 'kisah-nabi'
    const base = {
      storyId: seriesItem.id,
      seriesIndex,
      category: seriesItem.category?.slug || 'cerita-moral',
      categoryName: seriesItem.category?.name || '',
      ageRange: seriesItem.age_range || '',
      value: seriesItem.value || '',
      cover: { icon: BookOpen, from: isNabi ? '#2c3d85' : '#ff9d48', to: isNabi ? '#34c78e' : '#ffc93c' },
      playable: false,
    }

    if (episodes.length === 0) {
      return [{
        ...base,
        id: `cerita-${seriesItem.id}`,
        title: seriesItem.title,
        summary: seriesItem.description || seriesItem.title,
        duration: seriesItem.duration ? `${seriesItem.duration} menit` : '',
        image: seriesItem.thumbnail || undefined,
        badge: 'Baru',
        episodeNumber: 0,
        keywords: [seriesItem.title, seriesItem.value].filter(Boolean),
      }]
    }

    return episodes.map((episode) => ({
      ...base,
      id: `episode-${episode.id}`,
      apiEpisodeId: episode.id,
      playable: Boolean(episode.video_url || episode.has_content),
      title: episode.title,
      value: episode.moral_message || seriesItem.value || '',
      summary: episode.description || seriesItem.title,
      duration: episode.duration ? `${episode.duration} menit` : '',
      image: episode.thumbnail || seriesItem.thumbnail || undefined,
      badge: episode.episode_number === 1 ? 'Baru' : undefined,
      episodeNumber: episode.episode_number,
      keywords: [episode.title, seriesItem.title, seriesItem.value].filter(Boolean),
    }))
  }))

  // Urut per cerita (sesuai urutan di database), lalu nomor episode.
  const cards = groups.flat().sort((a, b) => a.seriesIndex - b.seriesIndex || a.episodeNumber - b.episodeNumber)
  registerCategories(cards)
  return cards
}
