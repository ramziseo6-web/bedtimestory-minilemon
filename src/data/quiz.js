// Logika kuis. Bank soal TIDAK ada di file ini: kategori (planet) dan soalnya berasal dari database
// (tabel quiz_categories & quiz_questions) lewat GET /api/quiz, dan dikelola di dashboard admin
// (menu Quiz). Konten contoh lama ada di src/_arsip-konten-contoh/quiz.js (tidak dipakai).
// Skor hanya hidup di layar dan tidak disimpan.
import { ILMU_ART } from './quizAssets'

export const MIXED_ID = 'campuran'

// Bentuk data API -> bentuk yang dipakai komponen kuis. Kategori tanpa soal disembunyikan.
export const mapQuizCategories = (apiCategories = []) =>
  apiCategories
    .map((c) => ({
      id: c.slug,
      label: c.label,
      short: c.short,
      tagline: c.tagline || '',
      art: c.art ? ILMU_ART(c.art) : ILMU_ART('Icon 1.png'),
      accent: c.accent || '#7aa2ff',
      mascot: c.mascot || 'biru-1',
      questions: (c.questions || []).map((q) => ({
        q: q.question,
        options: q.options,
        answer: q.answer,
        explain: q.explanation || '',
        image: q.image || '',
      })),
    }))
    .filter((c) => c.questions.length > 0)

export const getQuizCategory = (categories, id) => categories.find((c) => c.id === id) ?? null

// Misi campuran: kategori khusus yang dibangun dari semua kategori yang ada.
export const mixedCategory = {
  id: MIXED_ID,
  label: 'Misi Campuran',
  short: 'Campuran',
  tagline: 'Dua pertanyaan dari setiap planet.',
  accent: '#ffc93c',
  mascot: 'biru-1',
}

export const countQuestions = (categories) => categories.reduce((sum, c) => sum + c.questions.length, 0)

function shuffle(list) {
  const arr = [...list]
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

// Mengocok urutan jawaban sambil melacak index jawaban benar.
function prepare(question, categoryId) {
  const tagged = question.options.map((text, index) => ({ text, correct: index === question.answer }))
  const options = shuffle(tagged)
  return {
    id: `${categoryId}-${question.q}`,
    categoryId,
    q: question.q,
    explain: question.explain,
    image: question.image,
    options: options.map((o) => o.text),
    answer: options.findIndex((o) => o.correct),
  }
}

/** Satu putaran kuis: soal & jawaban dikocok setiap kali dimainkan. */
export function buildRound(categories, categoryId) {
  if (categoryId === MIXED_ID) {
    const picked = categories.flatMap((c) =>
      shuffle(c.questions)
        .slice(0, 2)
        .map((q) => prepare(q, c.id)),
    )
    return { category: mixedCategory, questions: shuffle(picked) }
  }
  const category = getQuizCategory(categories, categoryId)
  if (!category) return null
  return { category, questions: shuffle(category.questions).map((q) => prepare(q, category.id)) }
}

// 0-3 bintang. Selalu ada kalimat penyemangat, tidak ada skor yang disimpan.
export function starsFor(score, total) {
  const ratio = total ? score / total : 0
  if (ratio >= 0.85) return 3
  if (ratio >= 0.6) return 2
  if (score > 0) return 1
  return 0
}
