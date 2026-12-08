import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, Check, ChevronDown, Eye, Pencil, Plus, Search, Trash2, Users } from 'lucide-react'
import { newMockId, today } from './mockData'
import { useAdminData } from './useAdminData'
import { EmptyState, Field, ImageThumb, Modal, PageHeader, Pagination, StatusBadge } from '../AdminUI'

const categoryNames = ['Alam Semesta', 'Hewan', 'Tubuh Manusia', 'Bumi', 'Teknologi', 'Lingkungan', 'Cerita', 'Video Edukasi', 'Eksperimen']
const configs = {
  '/admin/users': {
    key: 'users', title: 'Data Pengguna', group: 'MANAJEMEN PENGGUNA', description: 'Kelola profil dan status akun di data simulasi.',
    prefix: 'usr', search: ['name', 'email'], filters: [{ key: 'role', label: 'Semua role', options: ['Pengguna', 'Editor', 'Admin'] }, { key: 'status', label: 'Semua status', options: ['Aktif', 'Nonaktif'] }],
    fields: [
      { name: 'name', label: 'Nama lengkap', required: true }, { name: 'email', label: 'Email', type: 'email', required: true },
      { name: 'role', label: 'Role', type: 'select', options: ['Pengguna', 'Editor', 'Admin'], required: true },
      { name: 'registered', label: 'Tanggal pendaftaran', type: 'date', required: true }, { name: 'status', label: 'Status', type: 'select', options: ['Aktif', 'Nonaktif'], required: true },
      { name: 'points', label: 'Poin', type: 'number', min: 0 },
    ],
    columns: [['id', 'ID'], ['name', 'Pengguna'], ['email', 'Email'], ['role', 'Role'], ['registered', 'Tanggal daftar'], ['status', 'Status'], ['points', 'Poin']],
  },
  '/admin/content/stories': {
    key: 'stories', title: 'Cerita & Episode', group: 'MANAJEMEN KONTEN', description: 'Atur cerita, episode, dan status publikasi.',
    prefix: 'story', search: ['title', 'slug'], filters: [{ key: 'category', label: 'Semua kategori', options: categoryNames }, { key: 'status', label: 'Semua status', options: ['Terbit', 'Draf'] }],
    fields: [
      { name: 'title', label: 'Judul', required: true }, { name: 'slug', label: 'Slug', required: true }, { name: 'description', label: 'Deskripsi', type: 'textarea' },
      { name: 'thumbnail', label: 'Thumbnail', hint: 'Tempel URL gambar untuk melihat pratinjau.' },
      { name: 'category', label: 'Kategori', type: 'select', options: categoryNames, required: true }, { name: 'ageRange', label: 'Rentang usia', placeholder: '6-10 tahun' },
      { name: 'value', label: 'Pesan moral / nilai', placeholder: 'Peduli' }, { name: 'status', label: 'Status', type: 'select', options: ['Terbit', 'Draf'], required: true },
    ],
    columns: [['thumbnail', 'Thumbnail'], ['title', 'Judul'], ['category', 'Kategori'], ['ageRange', 'Target usia'], ['episodes', 'Episode'], ['status', 'Status'], ['updated', 'Diperbarui']],
  },
  '/admin/content/videos': {
    key: 'videos', title: 'Video Pengetahuan', group: 'MANAJEMEN KONTEN', description: 'Kelola video edukasi dan pratinjau thumbnail.',
    prefix: 'video', search: ['title', 'slug'], filters: [{ key: 'category', label: 'Semua kategori', options: categoryNames }, { key: 'status', label: 'Semua status', options: ['Terbit', 'Draf'] }],
    fields: [
      { name: 'title', label: 'Judul video', required: true }, { name: 'slug', label: 'Slug', required: true }, { name: 'description', label: 'Deskripsi', type: 'textarea' },
      { name: 'thumbnail', label: 'Thumbnail', hint: 'Tempel URL gambar untuk melihat pratinjau.' }, { name: 'category', label: 'Kategori', type: 'select', options: categoryNames, required: true },
      { name: 'videoUrl', label: 'URL video' }, { name: 'duration', label: 'Durasi', placeholder: '06:24' }, { name: 'ageRange', label: 'Target usia', placeholder: '6-10 tahun' },
      { name: 'status', label: 'Status', type: 'select', options: ['Terbit', 'Draf'], required: true },
    ],
    columns: [['thumbnail', 'Thumbnail'], ['title', 'Judul video'], ['category', 'Kategori'], ['duration', 'Durasi'], ['status', 'Status'], ['published', 'Tanggal terbit']],
  },
  '/admin/content/articles': {
    key: 'articles', title: 'Artikel Ilmu', group: 'MANAJEMEN KONTEN', description: 'Tulis dan atur artikel ilmu pengetahuan.',
    prefix: 'article', search: ['title', 'slug', 'author'], filters: [{ key: 'category', label: 'Semua kategori', options: categoryNames }, { key: 'status', label: 'Semua status', options: ['Terbit', 'Draf'] }],
    fields: [
      { name: 'title', label: 'Judul artikel', required: true }, { name: 'slug', label: 'Slug', required: true }, { name: 'description', label: 'Deskripsi', type: 'textarea' },
      { name: 'content', label: 'Konten artikel', type: 'textarea', rows: 6 }, { name: 'thumbnail', label: 'Thumbnail', hint: 'Tempel URL gambar untuk melihat pratinjau.' },
      { name: 'category', label: 'Kategori', type: 'select', options: categoryNames, required: true }, { name: 'author', label: 'Penulis' },
      { name: 'status', label: 'Status', type: 'select', options: ['Terbit', 'Draf'], required: true },
    ],
    columns: [['thumbnail', 'Thumbnail'], ['title', 'Judul'], ['category', 'Kategori'], ['author', 'Penulis'], ['updated', 'Diperbarui'], ['status', 'Status']],
  },
  '/admin/content/categories': {
    key: 'categories', title: 'Kategori', group: 'MANAJEMEN KONTEN', description: 'Atur kategori yang digunakan oleh konten MiniLemon.',
    prefix: 'category', search: ['name', 'slug'], filters: [{ key: 'status', label: 'Semua status', options: ['Aktif', 'Nonaktif'] }],
    fields: [
      { name: 'name', label: 'Nama kategori', required: true }, { name: 'slug', label: 'Slug', required: true }, { name: 'description', label: 'Deskripsi', type: 'textarea' },
      { name: 'icon', label: 'Ikon', placeholder: 'BookOpen' }, { name: 'status', label: 'Status', type: 'select', options: ['Aktif', 'Nonaktif'], required: true },
    ],
    columns: [['name', 'Nama'], ['slug', 'Slug'], ['description', 'Deskripsi'], ['icon', 'Ikon'], ['status', 'Status']],
  },
}

function initialValue(config, field) {
  if (field.name === 'status') return config.key === 'categories' || config.key === 'users' ? 'Aktif' : 'Draf'
  if (field.name === 'registered' || field.name === 'updated') return today
  if (field.name === 'points') return 0
  if (field.name === 'category') return categoryNames[0]
  if (field.name === 'role') return 'Pengguna'
  return ''
}

function displayValue(item, key) {
  if (key === 'thumbnail') return <ImageThumb src={item[key]} alt={item.title || item.name} />
  if (key === 'name' && item.email) {
    return <span className="admin-user-cell"><span className="admin-avatar">{item.name?.slice(0, 1)}</span><strong>{item.name}</strong></span>
  }
  if (key === 'id') return <span className="admin-id">#{item[key]}</span>
  if (key === 'episodes') return `${item.episodes?.length || 0} episode`
  if (key === 'status') return <StatusBadge>{item[key]}</StatusBadge>
  if (!item[key] && ['published', 'updated'].includes(key)) return '—'
  return item[key] ?? '—'
}

function Details({ config, item, onClose }) {
  const content = config.key === 'users'
    ? [['Nama', item.name], ['Email', item.email], ['Role', item.role], ['Tanggal pendaftaran', item.registered], ['Cerita dibaca', item.storiesRead || 0], ['Video ditonton', item.videosWatched || 0], ['Poin', item.points || 0], ['Lencana', item.badges?.length ? item.badges.join(', ') : 'Belum ada']]
    : Object.entries(item).filter(([key]) => !['id', 'thumbnail', 'episodes', 'questions'].includes(key)).map(([key, value]) => [key, value])
  return (
    <Modal title={config.key === 'users' ? 'Detail pengguna' : 'Pratinjau'} onClose={onClose}>
      {item.thumbnail && <ImageThumb src={item.thumbnail} alt={item.title} className="admin-detail-image" />}
      <dl className="admin-detail-list">
        {content.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{String(value ?? '—')}</dd></div>)}
      </dl>
      {item.description && <p className="admin-preview-copy">{item.description}</p>}
      {item.content && <p className="admin-preview-copy">{item.content}</p>}
      {item.questions && <p className="admin-preview-copy">Quiz berisi {item.questions.length} pertanyaan.</p>}
      <footer className="admin-modal-footer"><button type="button" className="admin-button is-primary" onClick={onClose}>Tutup</button></footer>
    </Modal>
  )
}

function EpisodeManager({ story, onClose, onSave }) {
  const [episodes, setEpisodes] = useState(story.episodes || [])
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(null)
  const openForm = (episode, index) => {
    setEditing(index)
    setForm(episode ? { ...episode } : { number: episodes.length + 1, title: '', description: '', thumbnail: '', videoUrl: '', duration: '', status: 'Draf' })
  }
  const updateForm = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  const saveEpisode = (event) => {
    event.preventDefault()
    if (!form?.title.trim()) return
    const updated = [...episodes]
    if (editing === -1) updated.push({ ...form, number: updated.length + 1 })
    else updated[editing] = form
    setEpisodes(updated.map((episode, index) => ({ ...episode, number: index + 1 })))
    setForm(null)
  }
  const move = (index, direction) => {
    const next = [...episodes]
    const target = index + direction
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    setEpisodes(next.map((episode, order) => ({ ...episode, number: order + 1 })))
  }

  return (
    <Modal title="Kelola episode" description={story.title} onClose={onClose} wide>
      {form ? (
        <form className="admin-form-grid" onSubmit={saveEpisode}>
          <Field field={{ name: 'title', label: 'Judul episode', required: true }} value={form.title} onChange={updateForm} />
          <Field field={{ name: 'description', label: 'Deskripsi', type: 'textarea' }} value={form.description} onChange={updateForm} />
          <Field field={{ name: 'thumbnail', label: 'Thumbnail' }} value={form.thumbnail} onChange={updateForm} />
          <Field field={{ name: 'videoUrl', label: 'URL video' }} value={form.videoUrl} onChange={updateForm} />
          <Field field={{ name: 'duration', label: 'Durasi' }} value={form.duration} onChange={updateForm} />
          <Field field={{ name: 'status', label: 'Status', type: 'select', options: ['Terbit', 'Draf'] }} value={form.status} onChange={updateForm} />
          <footer className="admin-modal-footer"><button type="button" className="admin-button" onClick={() => setForm(null)}>Batal</button><button type="submit" className="admin-button is-primary">Simpan episode</button></footer>
        </form>
      ) : (
        <>
          <div className="admin-episode-list">
            {episodes.map((episode, index) => (
              <article className="admin-episode-row" key={`${episode.title}-${index}`}>
                <span className="admin-episode-number">{String(index + 1).padStart(2, '0')}</span>
                <div className="admin-episode-info"><strong>{episode.title}</strong><span>{episode.duration || 'Durasi belum diatur'} · {episode.status}</span></div>
                <button className="admin-icon-button" type="button" aria-label="Naikkan urutan" disabled={!index} onClick={() => move(index, -1)}><ArrowUp size={16} /></button>
                <button className="admin-icon-button" type="button" aria-label="Turunkan urutan" disabled={index === episodes.length - 1} onClick={() => move(index, 1)}><ArrowDown size={16} /></button>
                <button className="admin-icon-button" type="button" aria-label="Edit episode" onClick={() => openForm(episode, index)}><Pencil size={16} /></button>
                <button className="admin-icon-button is-danger" type="button" aria-label="Hapus episode" onClick={() => { if (window.confirm(`Hapus episode “${episode.title}”?`)) setEpisodes((current) => current.filter((_, i) => i !== index).map((item, order) => ({ ...item, number: order + 1 }))) }}><Trash2 size={16} /></button>
              </article>
            ))}
            {!episodes.length && <EmptyState title="Belum ada episode" description="Tambahkan episode pertama untuk cerita ini." />}
          </div>
          <footer className="admin-modal-footer"><button type="button" className="admin-button" onClick={onClose}>Batal</button><button type="button" className="admin-button is-quiet" onClick={() => openForm(null, -1)}><Plus size={16} /> Episode</button><button type="button" className="admin-button is-primary" onClick={() => onSave(episodes)}>Simpan urutan</button></footer>
        </>
      )}
    </Modal>
  )
}

function AdminResourcePage({ pathname }) {
  const config = configs[pathname]
  const { data, setData } = useAdminData()
  const rows = data[config.key]
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState({})
  const [sort, setSort] = useState({ key: '', direction: 1 })
  const [page, setPage] = useState(1)
  const [modal, setModal] = useState(null)
  const [episodeStory, setEpisodeStory] = useState(null)
  const pageSize = 7

  const filteredRows = useMemo(() => {
    const search = query.trim().toLowerCase()
    const matched = rows.filter((item) => {
      const matchesSearch = !search || config.search.some((key) => String(item[key] || '').toLowerCase().includes(search))
      const matchesFilters = Object.entries(filters).every(([key, value]) => !value || item[key] === value)
      return matchesSearch && matchesFilters
    })
    if (sort.key) matched.sort((a, b) => String(a[sort.key] || '').localeCompare(String(b[sort.key] || ''), 'id', { numeric: true }) * sort.direction)
    return matched
  }, [config.search, filters, query, rows, sort])
  const pageCount = Math.max(1, Math.ceil(filteredRows.length / pageSize))
  const visibleRows = filteredRows.slice((page - 1) * pageSize, page * pageSize)

  const openForm = (item) => {
    const values = item ? { ...item } : Object.fromEntries(config.fields.map((field) => [field.name, initialValue(config, field)]))
    setModal({ type: 'form', item, values })
  }

  const saveItem = (event) => {
    event.preventDefault()
    const values = { ...modal.values }
    if (config.key === 'users') values.points = Number(values.points || 0)
    values.id = modal.item?.id ?? newMockId(config.prefix)
    if (config.key === 'stories') {
      values.episodes = modal.item?.episodes || []
      values.updated = today
    }
    if (config.key === 'videos' && values.status === 'Terbit' && !values.published) values.published = today
    if (config.key === 'articles') values.updated = today
    setData((current) => ({
      ...current,
      [config.key]: modal.item
        ? current[config.key].map((item) => item.id === modal.item.id ? values : item)
        : [values, ...current[config.key]],
    }))
    setModal(null)
  }

  const deleteItem = (item) => {
    let warning = `Hapus “${item.name || item.title}”?`
    if (config.key === 'categories') {
      const assigned = ['stories', 'videos', 'articles', 'quizzes'].reduce((total, key) => total + data[key].filter((content) => content.category === item.name).length, 0)
      if (assigned) warning = `Kategori ini masih dipakai oleh ${assigned} konten. Hapus kategori “${item.name}” dari data simulasi? Konten terkait akan tetap tersimpan.`
    }
    if (!window.confirm(warning)) return
    setData((current) => ({ ...current, [config.key]: current[config.key].filter((row) => row.id !== item.id) }))
  }

  const toggleStatus = (item) => {
    const nextStatus = item.status === 'Terbit' || item.status === 'Aktif' ? (config.key === 'users' || config.key === 'categories' ? 'Nonaktif' : 'Draf') : (config.key === 'users' || config.key === 'categories' ? 'Aktif' : 'Terbit')
    setData((current) => ({ ...current, [config.key]: current[config.key].map((row) => row.id === item.id ? { ...row, status: nextStatus } : row) }))
  }

  const updateFormValue = (name, value) => setModal((current) => ({ ...current, values: { ...current.values, [name]: value } }))
  const handleSort = (key) => setSort((current) => ({ key, direction: current.key === key ? -current.direction : 1 }))

  return (
    <>
      <PageHeader eyebrow={config.group} title={config.title} description={config.description} actions={<button className="admin-button is-primary" type="button" onClick={() => openForm(null)}><Plus size={16} /> Tambah {config.key === 'users' ? 'pengguna' : config.key === 'categories' ? 'kategori' : config.key === 'stories' ? 'cerita' : config.key === 'videos' ? 'video' : 'artikel'}</button>} />
      <section className="admin-panel">
        <div className="admin-table-toolbar">
          <label className="admin-search"><Search size={17} /><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1) }} placeholder="Cari nama atau konten..." aria-label="Cari data" /></label>
          <div className="admin-filter-list">
            {config.filters.map((filter) => (
              <label className="admin-select-wrap" key={filter.key}>
                <select aria-label={filter.label} value={filters[filter.key] || ''} onChange={(event) => { setFilters((current) => ({ ...current, [filter.key]: event.target.value })); setPage(1) }}>
                  <option value="">{filter.label}</option>
                  {filter.options.map((option) => <option key={option} value={option}>{option}</option>)}
                </select>
                <ChevronDown size={14} />
              </label>
            ))}
          </div>
        </div>
        <div className="admin-table-scroll">
          <table className="admin-table">
            <thead><tr>{config.columns.map(([key, label]) => <th key={key}><button type="button" onClick={() => handleSort(key)}>{label}{sort.key === key ? (sort.direction === 1 ? ' ↑' : ' ↓') : ''}</button></th>)}<th>Aksi</th></tr></thead>
            <tbody>
              {visibleRows.map((item) => (
                <tr key={item.id}>
                  {config.columns.map(([key]) => <td key={key}>{displayValue(item, key)}</td>)}
                  <td><div className="admin-row-actions">
                    <button className="admin-icon-button" type="button" aria-label="Lihat detail" title="Lihat detail" onClick={() => setModal({ type: 'detail', item })}><Eye size={16} /></button>
                    <button className="admin-icon-button" type="button" aria-label="Edit" title="Edit" onClick={() => openForm(item)}><Pencil size={16} /></button>
                    {config.key === 'stories' && <button className="admin-icon-button" type="button" aria-label="Kelola episode" title="Kelola episode" onClick={() => setEpisodeStory(item)}><Users size={16} /></button>}
                    <button className="admin-icon-button" type="button" aria-label={item.status === 'Terbit' || item.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'} title={item.status === 'Terbit' || item.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'} onClick={() => toggleStatus(item)}><Check size={16} /></button>
                    <button className="admin-icon-button is-danger" type="button" aria-label="Hapus" title="Hapus" onClick={() => deleteItem(item)}><Trash2 size={16} /></button>
                  </div></td>
                </tr>
              ))}
              {!visibleRows.length && <tr><td colSpan={config.columns.length + 1}><EmptyState title="Data tidak ditemukan" /></td></tr>}
            </tbody>
          </table>
        </div>
        <Pagination page={page} pageCount={pageCount} onChange={setPage} />
      </section>

      {modal?.type === 'form' && (
        <Modal title={modal.item ? `Edit ${config.title.toLowerCase()}` : `Tambah ${config.title.toLowerCase()}`} description="Perubahan hanya disimpan ke data prototype di browser ini." onClose={() => setModal(null)} wide>
          <form className="admin-form-grid" onSubmit={saveItem}>
            {config.fields.map((field) => <Field key={field.name} field={field} value={modal.values[field.name]} onChange={updateFormValue} />)}
            {config.key === 'stories' && modal.item && <p className="admin-form-note">Episode: {modal.item.episodes?.length || 0}. Kelola urutan dan detail episode dari tombol episode pada tabel.</p>}
            <footer className="admin-modal-footer"><button type="button" className="admin-button" onClick={() => setModal(null)}>Batal</button><button type="submit" className="admin-button is-primary">Simpan perubahan</button></footer>
          </form>
        </Modal>
      )}
      {modal?.type === 'detail' && <Details config={config} item={modal.item} onClose={() => setModal(null)} />}
      {episodeStory && (
        <EpisodeManager
          story={episodeStory}
          onClose={() => setEpisodeStory(null)}
          onSave={(episodes) => {
            setData((current) => ({ ...current, stories: current.stories.map((story) => story.id === episodeStory.id ? { ...story, episodes, updated: today } : story) }))
            setEpisodeStory(null)
          }}
        />
      )}
    </>
  )
}

export default AdminResourcePage
