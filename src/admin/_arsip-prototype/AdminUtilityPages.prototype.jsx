import { useEffect, useMemo, useRef, useState } from 'react'
import { Grid2X2, ImagePlus, List, Search, Trash2, Upload } from 'lucide-react'
import { newMockId } from './mockData'
import { useAdminData } from './useAdminData'
import { EmptyState, Field, ImageThumb, Modal, PageHeader, StatusBadge } from '../AdminUI'

function AdminMediaPage() {
  const { data, setData } = useAdminData()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [view, setView] = useState('grid')
  const [file, setFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const previewRef = useRef('')
  const [selected, setSelected] = useState(null)
  const [error, setError] = useState('')
  const temporaryUrls = useRef(new Set())
  useEffect(() => () => {
    temporaryUrls.current.forEach((url) => URL.revokeObjectURL(url))
    temporaryUrls.current.clear()
  }, [])

  const items = useMemo(() => data.media.filter((item) =>
    (!category || item.category === category) && item.filename.toLowerCase().includes(query.toLowerCase()),
  ), [category, data.media, query])
  const addMedia = () => {
    if (!file) return
    setData((current) => ({ ...current, media: [{ id: newMockId('media'), filename: file.name, type: file.type, size: `${Math.max(1, Math.round(file.size / 1024))} KB`, category: 'Unggulan', url: previewUrl }, ...current.media] }))
    previewRef.current = ''
    setPreviewUrl('')
    setFile(null)
    setError('')
  }
  const onFile = (event) => {
    const next = event.target.files?.[0]
    event.target.value = ''
    setError('')
    if (!next) return
    if (!next.type.startsWith('image/')) {
      setError('Pilih file gambar untuk pratinjau lokal.')
      return
    }
    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current)
      temporaryUrls.current.delete(previewRef.current)
    }
    const url = URL.createObjectURL(next)
    previewRef.current = url
    temporaryUrls.current.add(url)
    setPreviewUrl(url)
    setFile(next)
  }
  const cancelUpload = () => {
    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current)
      temporaryUrls.current.delete(previewRef.current)
    }
    previewRef.current = ''
    setPreviewUrl('')
    setFile(null)
  }
  const remove = (item) => {
    if (window.confirm(`Hapus “${item.filename}” dari library prototype?`)) setData((current) => ({ ...current, media: current.media.filter((media) => media.id !== item.id) }))
  }

  return (
    <>
      <PageHeader eyebrow="MANAJEMEN WEBSITE" title="Media Library" description="Kelola daftar media simulasi dan pratinjau gambar lokal." actions={<label className="admin-button is-primary admin-upload-button"><Upload size={16} /> Pilih gambar<input type="file" accept="image/*" onChange={onFile} /></label>} />
      <div className="admin-local-only-note"><ImagePlus size={17} /><span>File hanya dipratinjau secara lokal. Tidak ada file yang diunggah ke server atau disimpan permanen.</span></div>
      {error && <p className="admin-inline-error" role="alert">{error}</p>}
      {file && <section className="admin-upload-preview"><ImageThumb src={previewUrl} alt={file.name} /><div><strong>{file.name}</strong><span>{file.type} · {Math.max(1, Math.round(file.size / 1024))} KB</span></div><button type="button" className="admin-button is-primary" onClick={addMedia}>Tambah ke data lokal</button><button type="button" className="admin-button" onClick={cancelUpload}>Batal</button></section>}
      <section className="admin-panel">
        <div className="admin-table-toolbar">
          <label className="admin-search"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari nama file..." aria-label="Cari media" /></label>
          <div className="admin-filter-list">
            <label className="admin-select-wrap"><select aria-label="Filter folder" value={category} onChange={(event) => setCategory(event.target.value)}><option value="">Semua folder</option>{[...new Set(data.media.map((item) => item.category))].map((item) => <option key={item}>{item}</option>)}</select></label>
            <div className="admin-view-switch"><button type="button" className={view === 'grid' ? 'is-selected' : ''} aria-label="Tampilan grid" onClick={() => setView('grid')}><Grid2X2 size={16} /></button><button type="button" className={view === 'list' ? 'is-selected' : ''} aria-label="Tampilan daftar" onClick={() => setView('list')}><List size={17} /></button></div>
          </div>
        </div>
        <div className={`admin-media-list${view === 'list' ? ' is-list' : ''}`}>
          {items.map((item) => <article key={item.id} className="admin-media-card"><button type="button" className="admin-media-preview" onClick={() => setSelected(item)} aria-label={`Pratinjau ${item.filename}`}><ImageThumb src={item.url} alt={item.filename} /></button><div className="admin-media-info"><strong>{item.filename}</strong><small>{item.type} · {item.size}</small><StatusBadge>{item.category}</StatusBadge></div><div className="admin-row-actions"><button type="button" className="admin-icon-button" aria-label="Pratinjau" onClick={() => setSelected(item)}><ImagePlus size={16} /></button><button type="button" className="admin-icon-button is-danger" aria-label="Hapus" onClick={() => remove(item)}><Trash2 size={16} /></button></div></article>)}
          {!items.length && <EmptyState title="Media tidak ditemukan" />}
        </div>
      </section>
      {selected && <Modal title="Pratinjau media" description={selected.filename} onClose={() => setSelected(null)}><ImageThumb src={selected.url} alt={selected.filename} className="admin-media-large-preview" /><dl className="admin-detail-list"><div><dt>Nama file</dt><dd>{selected.filename}</dd></div><div><dt>Jenis</dt><dd>{selected.type}</dd></div><div><dt>Ukuran</dt><dd>{selected.size}</dd></div><div><dt>Folder</dt><dd>{selected.category}</dd></div></dl></Modal>}
    </>
  )
}

const settingsFields = [
  { name: 'name', label: 'Nama website', required: true },
  { name: 'logo', label: 'Logo (URL)' },
  { name: 'description', label: 'Deskripsi website', type: 'textarea' },
  { name: 'email', label: 'Email kontak', type: 'email' },
  { name: 'instagram', label: 'Link Instagram' },
  { name: 'youtube', label: 'Link YouTube' },
  { name: 'footer', label: 'Informasi footer', type: 'textarea' },
]

function AdminSettingsPage() {
  const { data, setData } = useAdminData()
  const [draft, setDraft] = useState(data.settings)
  const [saved, setSaved] = useState(false)
  const update = (name, value) => { setSaved(false); setDraft((current) => ({ ...current, [name]: value })) }
  const save = (event) => {
    event.preventDefault()
    setData((current) => ({ ...current, settings: draft }))
    setSaved(true)
  }

  return (
    <>
      <PageHeader eyebrow="SISTEM" title="Pengaturan" description="Identitas dan informasi kontak website (data simulasi)." />
      <div className="admin-settings-grid">
        <section className="admin-panel admin-settings-panel"><div className="admin-panel-heading"><div><h2>Informasi website</h2><p>Perubahan hanya disimpan di browser ini.</p></div></div>
          <form className="admin-form-grid" onSubmit={save}>
            {settingsFields.map((field) => <Field key={field.name} field={field} value={draft[field.name]} onChange={update} />)}
            {draft.logo && <div className="admin-logo-preview"><span>Pratinjau logo</span><ImageThumb src={draft.logo} alt="Logo website" /></div>}
            <footer className="admin-modal-footer"><button type="submit" className="admin-button is-primary">Simpan pengaturan</button>{saved && <span className="admin-save-confirmation">Tersimpan di data prototype</span>}</footer>
          </form>
        </section>
        <aside className="admin-panel admin-prototype-card"><span className="admin-prototype-mark">ML</span><h2>Mode prototype</h2><p>Pengaturan ini belum diterapkan di website publik dan tidak dikirim ke database.</p><div className="admin-prototype-key">Penyimpanan <strong>Browser lokal</strong></div></aside>
      </div>
    </>
  )
}

export { AdminMediaPage, AdminSettingsPage }
