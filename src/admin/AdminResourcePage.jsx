import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, Check, ChevronDown, Eye, Film, HelpCircle, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { adminApi } from '../lib/miniLemonApi'
import { useToast } from './adminContexts'
import { ConfirmDialog, EmptyState, ErrorBlock, Field, ImageThumb, LoadingBlock, Modal, PageHeader, Pagination, StatusBadge } from './AdminUI'

const STATUS_LABEL = { published: 'Terbit', draft: 'Draf' }
const STATUS_OPTIONS = [{ value: 'published', label: 'Terbit' }, { value: 'draft', label: 'Draf' }]
const TYPE_LABEL = { story: 'Cerita', video: 'Video' }
const PAGE_SIZE = 10
const ARTICLE_CATEGORIES = [['sains', 'Sains'], ['tata-surya', 'Tata Surya'], ['hewan', 'Hewan'], ['alam', 'Alam'], ['tubuh-manusia', 'Tubuh Manusia']]
const ARTICLE_LABEL = Object.fromEntries(ARTICLE_CATEGORIES)
const MASCOTS = ['biru', 'coklat', 'merah'].flatMap((color) => [1, 2, 3, 4, 5, 6, 7].map((n) => `${color}-${n}`))
const QUIZ_ARTS = [['Icon 1.png', 'Antariksa / Tata Surya'], ['Icon 6.png', 'Sains'], ['icon 3.png', 'Hewan'], ['Icon 2.png', 'Tubuh Manusia'], ['Icon 4.png', 'Teknologi'], ['Icon 5.png', 'Alam']]

const dateText = (value) => (value ? new Date(value).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '—')
const emptyToNull = (value) => (value === '' || value === undefined ? null : value)
const numberOrNull = (value) => (value === '' || value === null || value === undefined ? null : Number(value))
// Galat untuk satu kolom: kunci persis (title) atau turunannya (sections.0.heading).
const errorFor = (errors, name) => errors[name] ?? Object.entries(errors).find(([key]) => key.startsWith(`${name}.`))?.[1]
const firstErrors = (errors = {}) => Object.fromEntries(Object.entries(errors).map(([key, messages]) => [key, Array.isArray(messages) ? messages[0] : String(messages)]))

/** Konfigurasi tiap halaman. `load` memanggil API; `fields(ctx)` menghasilkan isian form. */
const configs = {
  '/admin/users': {
    key: 'users', title: 'Data Pengguna', group: 'MANAJEMEN PENGGUNA', readOnly: true, noun: 'pengguna',
    description: 'Daftar akun terdaftar di database. Akun customer mendaftar sendiri dari website; data ini hanya dapat dilihat.',
    load: adminApi.users, searchPlaceholder: 'Cari nama atau email...',
    filters: () => [{ key: 'role', label: 'Semua role', options: [{ value: 'admin', label: 'Admin' }, { value: 'customer', label: 'Customer' }] }],
    columns: [['id', 'ID', 'id'], ['name', 'Pengguna', 'name'], ['email', 'Email', 'email'], ['role', 'Role', 'role'], ['created_at', 'Tanggal daftar', 'created_at']],
  },
  '/admin/content/stories': {
    key: 'stories', title: 'Cerita & Episode', group: 'MANAJEMEN KONTEN', noun: 'cerita', hasStatus: true, hasEpisodes: true,
    description: 'Tambah, ubah, hapus, dan terbitkan cerita. Kelola episode (naskah, video, thumbnail) dari tombol episode pada baris cerita.',
    load: adminApi.stories, create: adminApi.createStory, update: adminApi.updateStory, remove: adminApi.deleteStory, setStatus: adminApi.setStoryStatus,
    searchPlaceholder: 'Cari judul, deskripsi, atau nilai...', categoryType: 'story',
    filters: ({ categories }) => [
      { key: 'category_id', label: 'Semua kategori', options: categories.map((c) => ({ value: String(c.id), label: c.name })) },
      { key: 'status', label: 'Semua status', options: STATUS_OPTIONS },
    ],
    fields: ({ categories }) => [
      { name: 'title', label: 'Judul', required: true, full: true },
      { name: 'description', label: 'Deskripsi', type: 'textarea', required: true, full: true },
      { name: 'thumbnail', label: 'Thumbnail', type: 'media', kind: 'image', full: true, hint: 'Tempel URL gambar atau unggah ke Cloudflare R2.' },
      { name: 'category_id', label: 'Kategori', type: 'select', required: true, options: categories.map((c) => String(c.id)), optionLabels: categories.map((c) => c.name) },
      { name: 'age_range', label: 'Rentang usia', required: true, placeholder: '4-6 tahun', maxLength: 20 },
      { name: 'value', label: 'Nilai / pesan moral', required: true, placeholder: 'Akhlak sehari-hari', maxLength: 100 },
      { name: 'duration', label: 'Durasi (menit)', type: 'number', min: 1, max: 600 },
      { name: 'status', label: 'Status', type: 'select', required: true, options: ['published', 'draft'], optionLabels: ['Terbit', 'Draf'], hint: 'Draf tidak tampil di website. Pilih Terbit agar cerita muncul di halaman Cerita.' },
    ],
    defaults: { status: 'draft' },
    toPayload: (v) => ({ title: v.title, description: v.description, thumbnail: emptyToNull(v.thumbnail), category_id: Number(v.category_id), age_range: v.age_range, value: v.value, duration: numberOrNull(v.duration), status: v.status || 'draft' }),
    columns: [['thumbnail', 'Thumbnail'], ['title', 'Judul', 'title'], ['category', 'Kategori'], ['age_range', 'Target usia'], ['episodes_count', 'Episode'], ['status', 'Status', 'status'], ['updated_at', 'Diperbarui', 'updated_at']],
  },
  '/admin/content/videos': {
    key: 'videos', title: 'Video Pengetahuan', group: 'MANAJEMEN KONTEN', noun: 'video', hasStatus: true,
    description: 'Unggah video MP4 ke Cloudflare R2, lalu simpan URL-nya di sini. Hanya URL yang disimpan di database.',
    load: adminApi.videos, create: adminApi.createVideo, update: adminApi.updateVideo, remove: adminApi.deleteVideo, setStatus: adminApi.setVideoStatus,
    searchPlaceholder: 'Cari judul atau deskripsi...', categoryType: 'video',
    filters: ({ categories }) => [
      { key: 'category_id', label: 'Semua kategori', options: categories.map((c) => ({ value: String(c.id), label: c.name })) },
      { key: 'status', label: 'Semua status', options: STATUS_OPTIONS },
    ],
    fields: ({ categories }) => [
      { name: 'title', label: 'Judul video', required: true, full: true },
      { name: 'description', label: 'Deskripsi', type: 'textarea', full: true },
      { name: 'video_url', label: 'URL video (Cloudflare R2)', type: 'media', kind: 'video', required: true, full: true, hint: 'Harus langsung ke file .mp4 / .webm / .m4v, bukan link YouTube.' },
      { name: 'thumbnail', label: 'Thumbnail', type: 'media', kind: 'image', full: true },
      { name: 'category_id', label: 'Kategori', type: 'select', required: true, options: categories.map((c) => String(c.id)), optionLabels: categories.map((c) => c.name) },
      { name: 'duration', label: 'Durasi (menit)', type: 'number', min: 1, max: 600 },
      { name: 'status', label: 'Status', type: 'select', required: true, options: ['published', 'draft'], optionLabels: ['Terbit', 'Draf'], hint: 'Draf tidak tampil di website. Pilih Terbit agar video muncul dan bisa diputar pengunjung.' },
    ],
    defaults: { status: 'draft' },
    toPayload: (v) => ({ title: v.title, description: emptyToNull(v.description), video_url: (v.video_url || '').trim(), thumbnail: emptyToNull(v.thumbnail), category_id: Number(v.category_id), duration: numberOrNull(v.duration), status: v.status || 'draft' }),
    columns: [['thumbnail', 'Thumbnail'], ['title', 'Judul video', 'title'], ['category', 'Kategori'], ['duration', 'Durasi', 'duration'], ['video_url', 'URL video'], ['status', 'Status', 'status'], ['updated_at', 'Diperbarui', 'updated_at']],
  },
  '/admin/content/articles': {
    key: 'articles', title: 'Artikel Ilmu', group: 'MANAJEMEN KONTEN', noun: 'artikel', hasStatus: true,
    description: 'Materi untuk halaman Ilmu Pengetahuan di website. Hanya artikel berstatus Terbit yang tampil di website; jika kosong, halaman Ilmu ikut kosong.',
    load: adminApi.articles, create: adminApi.createArticle, update: adminApi.updateArticle, remove: adminApi.deleteArticle, setStatus: adminApi.setArticleStatus,
    searchPlaceholder: 'Cari judul atau ringkasan...',
    filters: () => [
      { key: 'category', label: 'Semua kategori', options: ARTICLE_CATEGORIES.map(([value, label]) => ({ value, label })) },
      { key: 'status', label: 'Semua status', options: STATUS_OPTIONS },
    ],
    fields: () => [
      { name: 'title', label: 'Judul', required: true, full: true },
      { name: 'category', label: 'Kategori', type: 'select', required: true, options: ARTICLE_CATEGORIES.map(([v]) => v), optionLabels: ARTICLE_CATEGORIES.map(([, l]) => l) },
      { name: 'status', label: 'Status', type: 'select', required: true, options: ['published', 'draft'], optionLabels: ['Terbit', 'Draf'], hint: 'Draf tidak tampil di website. Pilih Terbit agar artikel muncul di halaman Ilmu.' },
      { name: 'summary', label: 'Ringkasan (tampil di kartu)', type: 'textarea', required: true, full: true },
      { name: 'intro', label: 'Kalimat pembuka', type: 'textarea', full: true },
      { name: 'sections', label: 'Bagian materi', type: 'sections', hint: 'Tiap bagian punya judul dan isi. Boleh dikosongkan.' },
      { name: 'fun_fact', label: 'Tahukah kamu?', type: 'textarea', full: true },
      { name: 'activity', label: 'Coba sendiri (aktivitas)', type: 'textarea', full: true },
      { name: 'keywords', label: 'Kata kunci', full: true, hint: 'Pisahkan dengan koma, mis. air, suhu, es. Dipakai untuk pencarian.' },
      { name: 'thumbnail', label: 'Thumbnail', type: 'media', kind: 'image', full: true, hint: 'Opsional. Kosong = memakai ilustrasi kategori.' },
      { name: 'featured', label: 'Tampilkan sebagai materi unggulan', type: 'checkbox', full: true },
    ],
    defaults: { status: 'draft', featured: false, sections: [], keywords: '' },
    toForm: (item) => ({
      title: item.title, category: item.category, status: item.status, summary: item.summary || '', intro: item.intro || '',
      sections: (item.sections || []).map((x) => ({ heading: x.heading || '', text: x.text || '' })), fun_fact: item.fun_fact || '',
      activity: item.activity || '', keywords: (item.keywords || []).join(', '), thumbnail: item.thumbnail || '', featured: Boolean(item.featured),
    }),
    toPayload: (v) => ({
      title: v.title, category: v.category, summary: v.summary, intro: emptyToNull(v.intro),
      sections: (v.sections || []).filter((x) => (x.heading || '').trim() || (x.text || '').trim()),
      fun_fact: emptyToNull(v.fun_fact), activity: emptyToNull(v.activity),
      keywords: String(v.keywords || '').split(',').map((k) => k.trim()).filter(Boolean),
      thumbnail: emptyToNull(v.thumbnail), featured: Boolean(v.featured), status: v.status || 'draft',
    }),
    columns: [['thumbnail', 'Thumbnail'], ['title', 'Judul', 'title'], ['category', 'Kategori', 'category'], ['featured', 'Unggulan'], ['status', 'Status', 'status'], ['updated_at', 'Diperbarui', 'updated_at']],
  },
  '/admin/content/quizzes': {
    key: 'quizzes', title: 'Quiz', group: 'MANAJEMEN KONTEN', noun: 'kategori quiz', hasStatus: true, hasQuestions: true,
    description: 'Kelola planet (kategori) quiz dan soal-soalnya (ikon tanda tanya pada baris). Hanya kategori Terbit yang punya soal yang tampil di website.',
    load: adminApi.quizCategories, create: adminApi.createQuizCategory, update: adminApi.updateQuizCategory, remove: adminApi.deleteQuizCategory, setStatus: adminApi.setQuizCategoryStatus,
    searchPlaceholder: 'Cari nama planet...',
    filters: () => [{ key: 'status', label: 'Semua status', options: STATUS_OPTIONS }],
    fields: () => [
      { name: 'label', label: 'Nama lengkap', required: true, full: true, placeholder: 'Antariksa & Planet' },
      { name: 'short', label: 'Nama singkat', required: true, placeholder: 'Tata Surya', maxLength: 100 },
      { name: 'position', label: 'Urutan di peta', type: 'number', min: 0, max: 1000, hint: 'Kosongkan untuk ditaruh paling akhir.' },
      { name: 'tagline', label: 'Tagline', full: true, placeholder: 'Terbang melewati planet, bulan, dan bintang.' },
      { name: 'accent', label: 'Warna planet', type: 'color' },
      { name: 'mascot', label: 'Maskot', type: 'select', required: true, options: MASCOTS },
      { name: 'art', label: 'Ilustrasi planet', type: 'select', options: QUIZ_ARTS.map(([v]) => v), optionLabels: QUIZ_ARTS.map(([, l]) => l) },
      { name: 'status', label: 'Status', type: 'select', required: true, options: ['published', 'draft'], optionLabels: ['Terbit', 'Draf'], hint: 'Draf tidak tampil di website. Pilih Terbit, dan pastikan sudah ada minimal 1 soal agar quiz muncul di halaman Quiz.' },
    ],
    defaults: { accent: '#7aa2ff', mascot: 'biru-1', art: 'Icon 1.png', status: 'draft' },
    toPayload: (v) => ({
      label: v.label, short: v.short, tagline: emptyToNull(v.tagline), accent: v.accent, mascot: v.mascot, art: emptyToNull(v.art),
      status: v.status || 'draft', ...(v.position === '' || v.position === null || v.position === undefined ? {} : { position: Number(v.position) }),
    }),
    columns: [['label', 'Planet / kategori', 'label'], ['questions_count', 'Soal'], ['position', 'Urutan', 'position'], ['status', 'Status', 'status'], ['updated_at', 'Diperbarui', 'updated_at']],
  },
  '/admin/content/categories': {
    key: 'categories', title: 'Kategori', group: 'MANAJEMEN KONTEN', noun: 'kategori',
    description: 'Kategori untuk cerita dan video. Kategori yang masih dipakai tidak dapat dihapus.',
    load: adminApi.categories, create: adminApi.createCategory, update: adminApi.updateCategory, remove: adminApi.deleteCategory,
    searchPlaceholder: 'Cari nama atau slug...',
    filters: () => [{ key: 'type', label: 'Semua jenis', options: [{ value: 'story', label: 'Cerita' }, { value: 'video', label: 'Video' }] }],
    fields: ({ item }) => [
      { name: 'name', label: 'Nama kategori', required: true, maxLength: 100 },
      { name: 'slug', label: 'Slug', placeholder: 'otomatis dari nama', hint: 'Huruf kecil, angka, dan tanda hubung. Kosongkan untuk dibuat otomatis.' },
      { name: 'type', label: 'Jenis', type: 'select', required: true, options: ['story', 'video'], optionLabels: ['Cerita', 'Video'], disabled: Boolean(item && (item.stories_count + item.videos_count) > 0), hint: item && (item.stories_count + item.videos_count) > 0 ? 'Tidak dapat diubah karena kategori sudah dipakai.' : undefined },
    ],
    defaults: { type: 'story' },
    toPayload: (v, item) => ({ name: v.name, type: v.type, ...(item ? (v.slug ? { slug: v.slug } : {}) : { slug: v.slug || undefined }) }),
    columns: [['id', 'ID', 'id'], ['name', 'Nama', 'name'], ['slug', 'Slug', 'slug'], ['type', 'Jenis', 'type'], ['usage', 'Dipakai oleh']],
  },
}

function displayValue(config, item, key) {
  switch (key) {
    case 'thumbnail': return <ImageThumb src={item.thumbnail} alt={item.title} />
    case 'id': return <span className="admin-id">#{item.id}</span>
    case 'name':
      return config.key === 'users'
        ? <span className="admin-user-cell"><span className="admin-avatar">{item.name?.slice(0, 1)}</span><strong>{item.name}</strong></span>
        : <strong>{item.name}</strong>
    case 'title': return <strong>{item.title}</strong>
    case 'category': return typeof item.category === 'string' ? (ARTICLE_LABEL[item.category] ?? item.category) : (item.category?.name ?? '—')
    case 'featured': return item.featured ? 'Ya' : '—'
    case 'label': return <span><i className="admin-color-swatch" style={{ background: item.accent }} /><strong>{item.label}</strong></span>
    case 'questions_count': {
      const total = item.questions_count ?? 0
      return total === 0 && item.status === 'published'
        ? <span className="admin-status is-draf" title="Kategori Terbit tanpa soal tidak ditampilkan di website. Klik ikon tanda tanya untuk menambah soal.">0 soal · belum tampil</span>
        : `${total} soal`
    }
    case 'position': return item.position ?? '—'
    case 'episodes_count': return `${item.episodes_count ?? 0} episode`
    case 'status': return <StatusBadge>{STATUS_LABEL[item.status] ?? item.status}</StatusBadge>
    case 'role': return <StatusBadge>{item.role === 'admin' ? 'Admin' : 'Customer'}</StatusBadge>
    case 'type': return TYPE_LABEL[item.type] ?? item.type
    case 'usage': return `${item.type === 'story' ? item.stories_count : item.videos_count} ${item.type === 'story' ? 'cerita' : 'video'}`
    case 'duration': return item.duration ? `${item.duration} mnt` : '—'
    case 'video_url': return item.video_url ? <a className="admin-url-cell" href={item.video_url} target="_blank" rel="noreferrer" title={item.video_url}>{item.video_url.replace(/^https?:\/\//, '')}</a> : '—'
    case 'updated_at': case 'created_at': return dateText(item[key])
    default: return item[key] ?? '—'
  }
}

function Details({ config, item, onClose }) {
  const rows = {
    users: [['Nama', item.name], ['Email', item.email], ['Role', item.role], ['Tanggal daftar', dateText(item.created_at)]],
    stories: [['Judul', item.title], ['Kategori', item.category?.name], ['Rentang usia', item.age_range], ['Nilai', item.value], ['Durasi', item.duration ? `${item.duration} menit` : '—'], ['Jumlah episode', item.episodes_count], ['Status', STATUS_LABEL[item.status]], ['Diperbarui', dateText(item.updated_at)]],
    videos: [['Judul', item.title], ['Kategori', item.category?.name], ['Durasi', item.duration ? `${item.duration} menit` : '—'], ['URL video', item.video_url], ['Status', STATUS_LABEL[item.status]], ['Diperbarui', dateText(item.updated_at)]],
    articles: [['Judul', item.title], ['Kategori', ARTICLE_LABEL[item.category] ?? item.category], ['Unggulan', item.featured ? 'Ya' : 'Tidak'], ['Jumlah bagian', (item.sections || []).length], ['Kata kunci', (item.keywords || []).join(', ') || '—'], ['Status', STATUS_LABEL[item.status]], ['Diperbarui', dateText(item.updated_at)]],
    quizzes: [['Nama lengkap', item.label], ['Nama singkat', item.short], ['Tagline', item.tagline || '—'], ['Jumlah soal', item.questions_count ?? 0], ['Maskot', item.mascot], ['Warna', item.accent], ['Status', STATUS_LABEL[item.status]]],
    categories: [['Nama', item.name], ['Slug', item.slug], ['Jenis', TYPE_LABEL[item.type]], ['Dipakai oleh', `${item.stories_count + item.videos_count} konten`]],
  }[config.key]
  return (
    <Modal title="Detail" description={item.title || item.name || item.label} onClose={onClose} wide={config.key === 'videos'}>
      {item.thumbnail && <ImageThumb src={item.thumbnail} alt={item.title} className="admin-detail-image" />}
      {config.key === 'videos' && item.video_url && <video className="admin-video-preview" src={item.video_url} poster={item.thumbnail || undefined} controls preload="metadata" />}
      <dl className="admin-detail-list">{rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{String(value ?? '—')}</dd></div>)}</dl>
      {(item.description || item.summary) && <p className="admin-preview-copy">{item.description || item.summary}</p>}
      <footer className="admin-modal-footer"><button type="button" className="admin-button is-primary" onClick={onClose}>Tutup</button></footer>
    </Modal>
  )
}

/* ------------------------------ Episode ------------------------------ */

const episodeFields = [
  { name: 'episode_number', label: 'Nomor episode', type: 'number', required: true, min: 1, max: 1000 },
  { name: 'duration', label: 'Durasi (menit)', type: 'number', min: 1, max: 600 },
  { name: 'title', label: 'Judul episode', required: true, full: true },
  { name: 'description', label: 'Deskripsi singkat', type: 'textarea', full: true },
  { name: 'content', label: 'Naskah cerita', type: 'textarea', rows: 6, full: true },
  { name: 'moral_message', label: 'Pesan moral', type: 'textarea', full: true },
  { name: 'video_url', label: 'URL video (Cloudflare R2)', type: 'media', kind: 'video', full: true, hint: 'Opsional. File .mp4 / .webm / .m4v.' },
  { name: 'thumbnail', label: 'Thumbnail', type: 'media', kind: 'image', full: true },
]

function EpisodeManager({ story, onClose, onChanged }) {
  const toast = useToast()
  const [episodes, setEpisodes] = useState(null)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [form, setForm] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [confirm, setConfirm] = useState(null)

  const load = useCallback(() => {
    setError('')
    adminApi.episodes(story.id).then((r) => setEpisodes(r.data)).catch((e) => setError(e.message))
  }, [story.id])
  useEffect(() => { load() }, [load])

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase()
    return (episodes || []).filter((e) => !term || e.title.toLowerCase().includes(term) || (e.description || '').toLowerCase().includes(term))
  }, [episodes, search])

  const openForm = async (episode) => {
    setFieldErrors({})
    if (!episode) {
      const next = Math.max(0, ...(episodes || []).map((e) => e.episode_number)) + 1
      setForm({ id: null, values: { episode_number: next, title: '', description: '', content: '', moral_message: '', video_url: '', duration: '', thumbnail: '' } })
      return
    }
    try {
      const full = (await adminApi.episode(episode.id)).data
      setForm({ id: full.id, values: Object.fromEntries(episodeFields.map((f) => [f.name, full[f.name] ?? ''])) })
    } catch (e) { toast.error(e.message) }
  }

  const save = async (event) => {
    event.preventDefault()
    const v = form.values
    const payload = {
      episode_number: Number(v.episode_number), title: v.title, description: emptyToNull(v.description), content: emptyToNull(v.content),
      moral_message: emptyToNull(v.moral_message), video_url: emptyToNull((v.video_url || '').trim()), duration: numberOrNull(v.duration), thumbnail: emptyToNull(v.thumbnail),
    }
    setSaving(true); setFieldErrors({})
    try {
      if (form.id) await adminApi.updateEpisode(form.id, payload)
      else await adminApi.createEpisode(story.id, payload)
      toast.success(form.id ? 'Episode berhasil diperbarui.' : 'Episode berhasil ditambahkan.')
      setForm(null); load(); onChanged()
    } catch (e) {
      setFieldErrors(firstErrors(e.errors)); toast.error(e.message)
    } finally { setSaving(false) }
  }

  const remove = async () => {
    setSaving(true)
    try {
      await adminApi.deleteEpisode(confirm.id)
      toast.success('Episode berhasil dihapus.'); setConfirm(null); load(); onChanged()
    } catch (e) { toast.error(e.message) } finally { setSaving(false) }
  }

  const move = async (index, direction) => {
    const order = episodes.map((e) => e.id)
    const target = index + direction
    if (target < 0 || target >= order.length) return
    ;[order[index], order[target]] = [order[target], order[index]]
    try {
      const response = await adminApi.reorderEpisodes(story.id, order)
      setEpisodes(response.data); toast.success('Urutan episode diperbarui.'); onChanged()
    } catch (e) { toast.error(e.message); load() }
  }

  const setValue = (name, value) => setForm((c) => ({ ...c, values: { ...c.values, [name]: value } }))
  const onVideoMeta = (seconds) => {
    if (seconds > 0 && !form.values.duration) setValue('duration', Math.max(1, Math.ceil(seconds / 60)))
  }

  return (
    <Modal title="Kelola episode" description={story.title} onClose={onClose} wide>
      {form ? (
        <form className="admin-form-grid" onSubmit={save}>
          {episodeFields.map((field) => <Field key={field.name} field={field} value={form.values[field.name]} onChange={setValue} error={fieldErrors[field.name]} onVideoMeta={onVideoMeta} />)}
          <footer className="admin-modal-footer"><button type="button" className="admin-button" disabled={saving} onClick={() => setForm(null)}>Batal</button><button type="submit" className="admin-button is-primary" disabled={saving}>{saving ? 'Menyimpan…' : 'Simpan episode'}</button></footer>
        </form>
      ) : (
        <>
          <label className="admin-search" style={{ marginBottom: 12 }}><Search size={17} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari episode..." aria-label="Cari episode" /></label>
          {error ? <ErrorBlock message={error} onRetry={load} /> : !episodes ? <LoadingBlock /> : (
            <div className="admin-episode-list">
              {visible.map((episode) => {
                const index = episodes.findIndex((e) => e.id === episode.id)
                return (
                  <article className="admin-episode-row" key={episode.id}>
                    <span className="admin-episode-number">{String(episode.episode_number).padStart(2, '0')}</span>
                    <div className="admin-episode-info"><strong>{episode.title}</strong><span>{episode.duration ? `${episode.duration} mnt` : 'Durasi belum diatur'} · {episode.video_url ? 'Video tersedia' : 'Belum ada video'}</span></div>
                    <button className="admin-icon-button" type="button" aria-label="Naikkan urutan" title="Tukar nomor dengan episode di atasnya" disabled={Boolean(search) || index === 0} onClick={() => move(index, -1)}><ArrowUp size={16} /></button>
                    <button className="admin-icon-button" type="button" aria-label="Turunkan urutan" title="Tukar nomor dengan episode di bawahnya" disabled={Boolean(search) || index === episodes.length - 1} onClick={() => move(index, 1)}><ArrowDown size={16} /></button>
                    <button className="admin-icon-button" type="button" aria-label="Edit episode" onClick={() => openForm(episode)}><Pencil size={16} /></button>
                    <button className="admin-icon-button is-danger" type="button" aria-label="Hapus episode" onClick={() => setConfirm(episode)}><Trash2 size={16} /></button>
                  </article>
                )
              })}
              {!visible.length && <EmptyState title={episodes.length ? 'Episode tidak ditemukan' : 'Belum ada episode'} description={episodes.length ? 'Coba kata kunci lain.' : 'Tambahkan episode pertama untuk cerita ini.'} />}
            </div>
          )}
          <footer className="admin-modal-footer"><button type="button" className="admin-button" onClick={onClose}>Tutup</button><button type="button" className="admin-button is-primary" disabled={!episodes} onClick={() => openForm(null)}><Plus size={16} /> Tambah episode</button></footer>
        </>
      )}
      {confirm && <ConfirmDialog title="Hapus episode?" message={`Episode “${confirm.title}” akan dihapus permanen dari database.`} busy={saving} onConfirm={remove} onCancel={() => setConfirm(null)} />}
    </Modal>
  )
}

/* ------------------------------ Soal quiz ------------------------------ */

const LETTERS = ['A', 'B', 'C', 'D']
const emptyQuestion = () => ({ question: '', options: ['', '', '', ''], answer: '0', explanation: '', image: '' })

function QuestionManager({ category, onClose, onChanged }) {
  const toast = useToast()
  const [questions, setQuestions] = useState(null)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [form, setForm] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [confirm, setConfirm] = useState(null)

  const load = useCallback(() => {
    setError('')
    adminApi.quizQuestions(category.id).then((r) => setQuestions(r.data)).catch((e) => setError(e.message))
  }, [category.id])
  useEffect(() => { load() }, [load])

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase()
    return (questions || []).filter((q) => !term || q.question.toLowerCase().includes(term))
  }, [questions, search])

  const openForm = (question) => {
    setFieldErrors({})
    setForm(question
      ? { id: question.id, values: { question: question.question, options: [...question.options], answer: String(question.answer), explanation: question.explanation || '', image: question.image || '' } }
      : { id: null, values: emptyQuestion() })
  }

  const setValue = (name, value) => setForm((c) => {
    if (name.startsWith('option_')) {
      const options = [...c.values.options]
      options[Number(name.slice(7))] = value
      return { ...c, values: { ...c.values, options } }
    }
    return { ...c, values: { ...c.values, [name]: value } }
  })

  const save = async (event, addAnother = false) => {
    event?.preventDefault()
    const v = form.values
    const payload = { question: v.question, options: v.options, answer: Number(v.answer), explanation: emptyToNull(v.explanation), image: emptyToNull((v.image || '').trim()) }
    setSaving(true); setFieldErrors({})
    try {
      if (form.id) await adminApi.updateQuizQuestion(form.id, payload)
      else await adminApi.createQuizQuestion(category.id, payload)
      toast.success((form.id ? 'Soal berhasil diperbarui.' : 'Soal berhasil ditambahkan.')
        + (category.status === 'published' ? ' Kategori Terbit, jadi soal ini sudah tampil di website.' : ' Kategori masih Draf, terbitkan agar tampil di website.'))
      // "Simpan & tambah lagi": form dikosongkan untuk soal berikutnya, tanpa kembali ke daftar
      setForm(addAnother && !form.id ? { id: null, values: emptyQuestion() } : null); load(); onChanged()
    } catch (e) { setFieldErrors(firstErrors(e.errors)); toast.error(e.message) } finally { setSaving(false) }
  }

  const remove = async () => {
    setSaving(true)
    try { await adminApi.deleteQuizQuestion(confirm.id); toast.success('Soal berhasil dihapus.'); setConfirm(null); load(); onChanged() }
    catch (e) { toast.error(e.message) } finally { setSaving(false) }
  }

  return (
    <Modal title="Kelola soal quiz" description={category.label} onClose={onClose} wide>
      {form ? (
        <form className="admin-form-grid" onSubmit={save}>
          <Field field={{ name: 'question', label: 'Pertanyaan', type: 'textarea', required: true, full: true }} value={form.values.question} onChange={setValue} error={fieldErrors.question} />
          {LETTERS.map((letter, i) => (
            <Field key={letter} field={{ name: `option_${i}`, label: `Pilihan ${letter}`, required: true }} value={form.values.options[i]} onChange={setValue} error={fieldErrors[`options.${i}`] ?? (i === 0 ? fieldErrors.options : undefined)} />
          ))}
          <Field field={{ name: 'answer', label: 'Jawaban benar', type: 'select', required: true, options: ['0', '1', '2', '3'], optionLabels: LETTERS.map((l) => `Pilihan ${l}`) }} value={form.values.answer} onChange={setValue} error={fieldErrors.answer} />
          <Field field={{ name: 'explanation', label: 'Penjelasan jawaban', type: 'textarea', full: true, hint: 'Ditampilkan setelah anak menjawab.' }} value={form.values.explanation} onChange={setValue} error={fieldErrors.explanation} />
          <Field field={{ name: 'image', label: 'Gambar soal (opsional)', type: 'media', kind: 'image', full: true, hint: 'Tampil di bawah pertanyaan. Tempel URL gambar atau unggah ke R2.' }} value={form.values.image} onChange={setValue} error={fieldErrors.image} />
          <footer className="admin-modal-footer"><button type="button" className="admin-button" disabled={saving} onClick={() => setForm(null)}>Batal</button>{!form.id && <button type="button" className="admin-button" disabled={saving} onClick={() => save(null, true)}>Simpan & tambah lagi</button>}<button type="submit" className="admin-button is-primary" disabled={saving}>{saving ? 'Menyimpan…' : 'Simpan soal'}</button></footer>
        </form>
      ) : (
        <>
          <label className="admin-search" style={{ marginBottom: 12 }}><Search size={17} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari soal..." aria-label="Cari soal" /></label>
          {error ? <ErrorBlock message={error} onRetry={load} /> : !questions ? <LoadingBlock /> : (
            <div className="admin-episode-list">
              {visible.map((q, index) => (
                <article className="admin-episode-row" key={q.id}>
                  <span className="admin-episode-number">{String(index + 1).padStart(2, '0')}</span>
                  <div className="admin-episode-info"><strong className="admin-question-text">{q.question}</strong><span>Jawaban benar: {LETTERS[q.answer]}. {q.options[q.answer]}</span></div>
                  <button className="admin-icon-button" type="button" aria-label="Edit soal" onClick={() => openForm(q)}><Pencil size={16} /></button>
                  <button className="admin-icon-button is-danger" type="button" aria-label="Hapus soal" onClick={() => setConfirm(q)}><Trash2 size={16} /></button>
                </article>
              ))}
              {!visible.length && <EmptyState title={questions.length ? 'Soal tidak ditemukan' : 'Belum ada soal'} description={questions.length ? 'Coba kata kunci lain.' : 'Tambahkan soal pertama untuk kategori ini.'} />}
            </div>
          )}
          <footer className="admin-modal-footer"><button type="button" className="admin-button" onClick={onClose}>Tutup</button><button type="button" className="admin-button is-primary" disabled={!questions} onClick={() => openForm(null)}><Plus size={16} /> Tambah soal</button></footer>
        </>
      )}
      {confirm && <ConfirmDialog title="Hapus soal?" message={`Soal “${confirm.question}” akan dihapus permanen dari database.`} busy={saving} onConfirm={remove} onCancel={() => setConfirm(null)} />}
    </Modal>
  )
}

/* ------------------------------ Halaman ------------------------------ */

function AdminResourcePage({ pathname }) {
  const config = configs[pathname]
  const toast = useToast()
  const [rows, setRows] = useState(null)
  const [meta, setMeta] = useState({ last_page: 1, total: 0 })
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState({})
  const [sort, setSort] = useState({ key: '', dir: 'desc' })
  const [page, setPage] = useState(1)
  const [reload, setReload] = useState(0)
  const [categories, setCategories] = useState([])
  const [modal, setModal] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [saving, setSaving] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [episodeStory, setEpisodeStory] = useState(null)
  const [quizCategory, setQuizCategory] = useState(null)

  useEffect(() => { const t = setTimeout(() => { setSearch(query.trim()); setPage(1) }, 300); return () => clearTimeout(t) }, [query])

  useEffect(() => {
    if (!config.categoryType) return
    adminApi.categories({ type: config.categoryType, per_page: 100 }).then((r) => setCategories(r.data)).catch(() => setCategories([]))
  }, [config.categoryType, reload])

  useEffect(() => {
    let active = true
    const params = { page, per_page: PAGE_SIZE, search, ...filters, ...(sort.key ? { sort: sort.key, dir: sort.dir } : {}) }
    config.load(params)
      .then((r) => { if (active) { setRows(r.data); setMeta(r.meta || { last_page: 1, total: r.data.length }); setError('') } })
      .catch((e) => { if (active) setError(e.message) })
    return () => { active = false }
  }, [config, page, search, filters, sort, reload])

  const refresh = () => setReload((n) => n + 1)
  const ctx = { categories, item: modal?.item }
  const fields = config.fields ? config.fields(ctx) : []

  const openForm = (item) => {
    setFieldErrors({})
    const base = Object.fromEntries(fields.map((f) => [f.name, '']))
    const values = item && config.toForm
      ? { ...base, ...config.toForm(item) }
      : item
      ? { ...base, ...Object.fromEntries(fields.map((f) => [f.name, item[f.name] ?? ''])), ...(item.category_id ? { category_id: String(item.category_id) } : {}) }
      : { ...base, ...config.defaults, ...(categories.length === 1 && config.categoryType ? { category_id: String(categories[0].id) } : {}) }
    setModal({ type: 'form', item, values })
  }

  const saveItem = async (event) => {
    event.preventDefault()
    const payload = config.toPayload(modal.values, modal.item)
    setSaving(true); setFieldErrors({})
    try {
      if (modal.item) await config.update(modal.item.id, payload)
      else await config.create(payload)
      const savedAs = config.hasStatus ? payload.status : null
      toast.success(
        (modal.item ? `Data ${config.noun} berhasil diperbarui.` : `Data ${config.noun} berhasil ditambahkan.`)
        + (savedAs === 'draft' ? ' Status masih Draf, jadi belum tampil di website. Klik ikon centang untuk menerbitkan.' : '')
        + (config.key === 'quizzes' && savedAs === 'published' && !(modal.item?.questions_count > 0) ? ' Kategori ini belum punya soal, jadi belum tampil di website. Klik ikon tanda tanya untuk menambah soal.' : ''),
      )
      setModal(null); refresh()
    } catch (e) {
      setFieldErrors(firstErrors(e.errors)); toast.error(e.message)
    } finally { setSaving(false) }
  }

  const deleteItem = async () => {
    setSaving(true)
    try {
      await config.remove(confirm.id)
      toast.success(`Data ${config.noun} berhasil dihapus.`)
      setConfirm(null)
      if (rows.length === 1 && page > 1) setPage(page - 1)
      refresh()
    } catch (e) { toast.error(e.message); setConfirm(null) } finally { setSaving(false) }
  }

  const toggleStatus = async (item) => {
    const next = item.status === 'published' ? 'draft' : 'published'
    try {
      await config.setStatus(item.id, next)
      const name = item.title || item.label || item.name
      toast.success(next === 'published'
        ? `“${name}” diterbitkan.${config.key === 'quizzes' && !(item.questions_count > 0) ? ' Belum punya soal, jadi belum tampil di website sampai ada minimal 1 soal.' : ''}`
        : `“${name}” dijadikan draf.`)
      refresh()
    } catch (e) { toast.error(e.message) }
  }

  const handleSort = (key) => { setSort((c) => ({ key, dir: c.key === key && c.dir === 'asc' ? 'desc' : 'asc' })); setPage(1) }
  // Galat sebuah kolom dihapus begitu pengguna mulai memperbaikinya.
  const clearError = (name) => setFieldErrors((current) => Object.fromEntries(Object.entries(current).filter(([key]) => key !== name && !key.startsWith(`${name}.`))))
  const setValue = (name, value) => { clearError(name); setModal((c) => ({ ...c, values: { ...c.values, [name]: value } })) }
  const onVideoMeta = (seconds) => { if (seconds > 0 && !modal.values.duration) setValue('duration', Math.max(1, Math.ceil(seconds / 60))) }
  const filterDefs = config.filters(ctx)

  const deleteMessage = (item) => {
    if (config.key === 'stories') return `Cerita “${item.title}” beserta ${item.episodes_count ?? 0} episodenya akan dihapus permanen dari database.`
    if (config.key === 'quizzes') return `Kategori quiz “${item.label}” beserta ${item.questions_count ?? 0} soalnya akan dihapus permanen dari database.`
    if (config.key === 'articles') return `Artikel “${item.title}” akan dihapus permanen dari database.`
    if (config.key === 'categories') return `Kategori “${item.name}” akan dihapus permanen.`
    return `“${item.title}” akan dihapus permanen dari database. File video di Cloudflare R2 tidak ikut terhapus.`
  }

  return (
    <>
      <PageHeader eyebrow={config.group} title={config.title} description={config.description} actions={!config.readOnly && <button className="admin-button is-primary" type="button" onClick={() => openForm(null)}><Plus size={16} /> Tambah {config.noun}</button>} />
      <section className="admin-panel">
        <div className="admin-table-toolbar">
          <label className="admin-search"><Search size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={config.searchPlaceholder} aria-label="Cari data" /></label>
          <div className="admin-filter-list">
            {filterDefs.map((filter) => (
              <label className="admin-select-wrap" key={filter.key}>
                <select aria-label={filter.label} value={filters[filter.key] || ''} onChange={(e) => { setFilters((c) => ({ ...c, [filter.key]: e.target.value })); setPage(1) }}>
                  <option value="">{filter.label}</option>
                  {filter.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <ChevronDown size={14} />
              </label>
            ))}
          </div>
        </div>
        {error ? <ErrorBlock message={error} onRetry={refresh} /> : !rows ? <LoadingBlock /> : (
          <>
            <div className="admin-table-scroll">
              <table className="admin-table">
                <thead><tr>{config.columns.map(([key, label, sortKey]) => <th key={key}>{sortKey ? <button type="button" onClick={() => handleSort(sortKey)}>{label}{sort.key === sortKey ? (sort.dir === 'asc' ? ' ↑' : ' ↓') : ''}</button> : label}</th>)}<th>Aksi</th></tr></thead>
                <tbody>
                  {rows.map((item) => (
                    <tr key={item.id}>
                      {config.columns.map(([key]) => <td key={key}>{displayValue(config, item, key)}</td>)}
                      <td><div className="admin-row-actions">
                        <button className="admin-icon-button" type="button" aria-label="Lihat detail" title="Lihat detail" onClick={() => setModal({ type: 'detail', item })}><Eye size={16} /></button>
                        {!config.readOnly && <button className="admin-icon-button" type="button" aria-label="Edit" title="Edit" onClick={() => openForm(item)}><Pencil size={16} /></button>}
                        {config.hasEpisodes && <button className="admin-icon-button" type="button" aria-label="Kelola episode" title="Kelola episode" onClick={() => setEpisodeStory(item)}><Film size={16} /></button>}
                        {config.hasQuestions && <button className="admin-icon-button" type="button" aria-label="Kelola soal" title="Kelola soal" onClick={() => setQuizCategory(item)}><HelpCircle size={16} /></button>}
                        {config.hasStatus && <button className="admin-icon-button" type="button" aria-label={item.status === 'published' ? 'Jadikan draf' : 'Terbitkan'} title={item.status === 'published' ? 'Jadikan draf' : 'Terbitkan'} onClick={() => toggleStatus(item)}><Check size={16} /></button>}
                        {!config.readOnly && <button className="admin-icon-button is-danger" type="button" aria-label="Hapus" title="Hapus" onClick={() => setConfirm(item)}><Trash2 size={16} /></button>}
                      </div></td>
                    </tr>
                  ))}
                  {!rows.length && <tr><td colSpan={config.columns.length + 1}><EmptyState title="Data tidak ditemukan" /></td></tr>}
                </tbody>
              </table>
            </div>
            <Pagination page={page} pageCount={meta.last_page} total={meta.total} onChange={setPage} />
          </>
        )}
      </section>

      {modal?.type === 'form' && (
        <Modal title={modal.item ? `Edit ${config.noun}` : `Tambah ${config.noun}`} description="Perubahan langsung disimpan ke database." onClose={() => !saving && setModal(null)} wide>
          <form className="admin-form-grid" onSubmit={saveItem}>
            {fields.map((field) => <Field key={field.name} field={field} value={modal.values[field.name]} onChange={setValue} error={errorFor(fieldErrors, field.name)} onVideoMeta={onVideoMeta} />)}
            <footer className="admin-modal-footer"><button type="button" className="admin-button" disabled={saving} onClick={() => setModal(null)}>Batal</button><button type="submit" className="admin-button is-primary" disabled={saving}>{saving ? 'Menyimpan…' : 'Simpan perubahan'}</button></footer>
          </form>
        </Modal>
      )}
      {modal?.type === 'detail' && <Details config={config} item={modal.item} onClose={() => setModal(null)} />}
      {confirm && <ConfirmDialog title={`Hapus ${config.noun}?`} message={deleteMessage(confirm)} busy={saving} onConfirm={deleteItem} onCancel={() => setConfirm(null)} />}
      {quizCategory && <QuestionManager category={quizCategory} onClose={() => setQuizCategory(null)} onChanged={refresh} />}
      {episodeStory && <EpisodeManager story={episodeStory} onClose={() => setEpisodeStory(null)} onChanged={refresh} />}
    </>
  )
}

export default AdminResourcePage
