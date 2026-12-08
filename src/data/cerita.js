// Data halaman /cerita: HANYA kategori (ikon & warna label dari desain) dan fungsi filter.
// Isi cerita berasal dari database (tabel stories & episodes) lewat GET /api/stories dan
// GET /api/stories/{id}/episodes; kelola di dashboard admin. Konten contoh lama ada di
// src/_arsip-konten-contoh/cerita.js (tidak dipakai).
import { BookOpen, Crown, HandHeart, Moon, Sparkles, Turtle } from 'lucide-react'

export const ALL_CATEGORY = 'semua'

// `pill` = warna label kategori pada kartu & detail (token warna Minilemon).
export const ceritaCategories = [
  { id: ALL_CATEGORY, label: 'Semua', icon: Sparkles },
  { id: 'dongeng', label: 'Dongeng', icon: Crown, pill: 'bg-lavender-400 text-navy-950' },
  { id: 'kisah-nabi', label: 'Kisah Nabi', icon: Moon, pill: 'bg-mint-400 text-navy-950' },
  { id: 'fabel', label: 'Fabel', icon: Turtle, pill: 'bg-coral-400 text-navy-950' },
  { id: 'cerita-moral', label: 'Cerita Moral', icon: HandHeart, pill: 'bg-yellow-400 text-navy-950' },
]

// Kategori cerita yang dibuat admin (tabel categories, jenis "story") dan belum punya gaya khusus
// di atas dipakai dengan gaya netral. Diisi oleh registerCategories() setelah data dimuat.
const dynamicCategories = new Map()
const NEUTRAL_PILL = 'bg-lavender-400 text-navy-950'

export function registerCategories(cards = []) {
  cards.forEach((c) => {
    if (c.category && !ceritaCategories.some((k) => k.id === c.category)) {
      dynamicCategories.set(c.category, { id: c.category, label: c.categoryName || c.category, icon: BookOpen, pill: NEUTRAL_PILL })
    }
  })
}

export const getCategory = (id) => ceritaCategories.find((c) => c.id === id) ?? dynamicCategories.get(id)

/** Daftar chip filter: kategori bawaan desain + kategori baru dari database. */
export const categoriesFor = (cards = []) => {
  registerCategories(cards)
  return [...ceritaCategories, ...dynamicCategories.values()]
}

// Pencarian: semua kata yang diketik harus ada di judul, ringkasan, kategori,
// nilai moral, atau kata kunci cerita (tidak peka huruf besar/kecil).
export function filterStories(list, { query, category }) {
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean)
  return list.filter((s) => {
    if (category !== ALL_CATEGORY && s.category !== category) return false
    if (tokens.length === 0) return true
    const haystack = [s.title, s.summary, s.value, getCategory(s.category)?.label, ...s.keywords]
      .join(' ')
      .toLowerCase()
    return tokens.every((t) => haystack.includes(t))
  })
}
