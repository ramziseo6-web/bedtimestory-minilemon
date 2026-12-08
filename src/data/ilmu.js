// Data halaman /ilmu (pusat belajar). File ini terpisah dari data/science.js
// supaya kartu kategori di Beranda tidak ikut berubah.
//
// Gambar memakai ilustrasi asli dari tim desain (public/assets/asset asli/icon sains).
// Ilustrasi tersedia per KATEGORI, jadi setiap materi memakai gambar kategorinya
// kecuali materi itu mengisi `image` sendiri.
import { FlaskConical, HeartPulse, Leaf, Orbit, PawPrint, Sparkles } from 'lucide-react'

const ICON_ROOT = '/assets/asset asli/icon sains'
const art = (file) => encodeURI(`${ICON_ROOT}/${file}`)

export const ALL_CATEGORY = 'semua'

// `pill` = warna label kategori pada kartu & detail (token warna Minilemon).
export const ilmuCategories = [
  { id: ALL_CATEGORY, label: 'Semua', icon: Sparkles },
  { id: 'sains', label: 'Sains', icon: FlaskConical, image: art('Icon 6.png'), pill: 'bg-yellow-400 text-navy-950' },
  { id: 'tata-surya', label: 'Tata Surya', icon: Orbit, image: art('Icon 1.png'), pill: 'bg-navy-700 text-white' },
  { id: 'hewan', label: 'Hewan', icon: PawPrint, image: art('icon 3.png'), pill: 'bg-coral-400 text-navy-950' },
  { id: 'alam', label: 'Alam', icon: Leaf, image: art('Icon 5.png'), pill: 'bg-mint-400 text-navy-950' },
  { id: 'tubuh-manusia', label: 'Tubuh Manusia', icon: HeartPulse, image: art('Icon 2.png'), pill: 'bg-lavender-400 text-navy-950' },
]

export const getCategory = (id) => ilmuCategories.find((c) => c.id === id)

// Isi artikel (materi) TIDAK lagi ada di file ini: diambil dari database lewat GET /api/articles
// dan dikelola di dashboard admin (menu Artikel Ilmu). File ini hanya memuat kategori + helper.
// Bentuk materi (hasil mapArticle):
// { id, category, title, summary, intro, sections: [{ heading, text }],
//   funFact, activity, keywords: [], featured, image, readMinutes }

export const formatPublishedDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : ''

// Perkiraan waktu baca (200 kata per menit, minimal 2 menit).
const wordCount = (m) =>
  [m.intro, ...m.sections.map((s) => `${s.heading} ${s.text}`), m.funFact, m.activity ?? '']
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length

// Bentuk data API (tabel articles) -> bentuk yang dipakai komponen /ilmu.
export const mapArticle = (a) => {
  const material = {
    id: String(a.id),
    category: a.category,
    title: a.title,
    summary: a.summary,
    intro: a.intro || '',
    sections: a.sections || [],
    funFact: a.fun_fact || '',
    activity: a.activity || '',
    keywords: a.keywords || [],
    featured: Boolean(a.featured),
    image: a.thumbnail || getCategory(a.category)?.image,
    // Tanggal publikasi pertama (kolom articles.published_at); cadangan: tanggal dibuat.
    publishedAt: a.published_at || a.created_at || null,
  }
  return { ...material, readMinutes: Math.max(2, Math.round(wordCount(material) / 200)) }
}

// Pencarian: semua kata yang diketik harus ada di judul, ringkasan, kategori,
// atau kata kunci materi (tidak peka huruf besar/kecil).
export function filterMaterials(list, { query, category }) {
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean)
  return list.filter((m) => {
    if (category !== ALL_CATEGORY && m.category !== category) return false
    if (tokens.length === 0) return true
    const haystack = [m.title, m.summary, getCategory(m.category)?.label, ...m.keywords]
      .join(' ')
      .toLowerCase()
    return tokens.every((t) => haystack.includes(t))
  })
}

// Materi terkait untuk bagian bawah halaman detail: satu kategori dulu, lalu sisanya.
export function getRelated(material, list, limit = 3) {
  const others = list.filter((m) => m.id !== material.id)
  const same = others.filter((m) => m.category === material.category)
  const rest = others.filter((m) => m.category !== material.category)
  return [...same, ...rest].slice(0, limit)
}
