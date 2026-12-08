import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ImagePlus, RefreshCw, Search } from 'lucide-react'
import { adminApi, miniLemonApi } from '../lib/miniLemonApi'
import { useToast } from './adminContexts'
import { EmptyState, ErrorBlock, Field, ImageThumb, LoadingBlock, Modal, PageHeader, Pagination, StatusBadge } from './AdminUI'

const TABS = [['story', 'Cerita'], ['episode', 'Episode'], ['video', 'Video']]
const STATUS_LABEL = { published: 'Terbit', draft: 'Draf' }

/** Manajemen thumbnail: ubah/hapus alamat gambar cerita, episode, dan video (tersimpan di kolom thumbnail). */
function AdminMediaPage() {
  const toast = useToast()
  const [type, setType] = useState('story')
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [missing, setMissing] = useState(false)
  const [page, setPage] = useState(1)
  const [rows, setRows] = useState(null)
  const [meta, setMeta] = useState({ last_page: 1, total: 0 })
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [fieldError, setFieldError] = useState('')

  useEffect(() => { const t = setTimeout(() => { setSearch(query.trim()); setPage(1) }, 300); return () => clearTimeout(t) }, [query])

  useEffect(() => {
    let active = true
    adminApi.thumbnails({ type, search, page, per_page: 12, ...(missing ? { missing: 1 } : {}) })
      .then((r) => { if (active) { setRows(r.data); setMeta(r.meta || { last_page: 1, total: r.data.length }); setError('') } })
      .catch((e) => { if (active) setError(e.message) })
    return () => { active = false }
  }, [type, search, missing, page, reload])

  const save = async (event, remove = false) => {
    event?.preventDefault()
    const value = remove ? null : (editing.value || '').trim() || null
    setSaving(true); setFieldError('')
    try {
      await adminApi.setThumbnail(editing.item.type, editing.item.id, value)
      toast.success(value ? 'Thumbnail berhasil disimpan.' : 'Thumbnail dihapus.')
      setEditing(null); setReload((n) => n + 1)
    } catch (e) {
      setFieldError(e.errors?.thumbnail?.[0] || ''); toast.error(e.message)
    } finally { setSaving(false) }
  }

  return (
    <>
      <PageHeader eyebrow="MANAJEMEN WEBSITE" title="Thumbnail & Media" description="Atur gambar thumbnail cerita, episode, dan video. Gambar dapat diunggah ke Cloudflare R2 atau berupa URL yang sudah ada." />
      <section className="admin-panel">
        <div className="admin-tabs" role="tablist">
          {TABS.map(([key, label]) => <button type="button" role="tab" aria-selected={type === key} key={key} className={type === key ? 'is-selected' : ''} onClick={() => { setType(key); setRows(null); setPage(1) }}>{label}</button>)}
        </div>
        <div className="admin-table-toolbar">
          <label className="admin-search"><Search size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari judul..." aria-label="Cari judul" /></label>
          <label className="admin-choice"><input type="checkbox" checked={missing} onChange={(e) => { setMissing(e.target.checked); setPage(1) }} /> Hanya yang belum punya thumbnail</label>
        </div>
        {error ? <ErrorBlock message={error} onRetry={() => setReload((n) => n + 1)} /> : !rows ? <LoadingBlock /> : (
          <>
            <div className="admin-media-list">
              {rows.map((item) => (
                <article key={`${item.type}-${item.id}`} className="admin-media-card">
                  <button type="button" className="admin-media-preview" onClick={() => setEditing({ item, value: item.thumbnail || '' })} aria-label={`Ubah thumbnail ${item.title}`}><ImageThumb src={item.thumbnail} alt={item.title} /></button>
                  <div className="admin-media-info"><strong title={item.title}>{item.title}</strong><small>{item.subtitle}</small>{item.status && <StatusBadge>{STATUS_LABEL[item.status] ?? item.status}</StatusBadge>}</div>
                  <div className="admin-row-actions"><button type="button" className="admin-icon-button" aria-label="Ubah thumbnail" title="Ubah thumbnail" onClick={() => setEditing({ item, value: item.thumbnail || '' })}><ImagePlus size={16} /></button></div>
                </article>
              ))}
              {!rows.length && <EmptyState title="Data tidak ditemukan" />}
            </div>
            <Pagination page={page} pageCount={meta.last_page} total={meta.total} onChange={setPage} />
          </>
        )}
      </section>
      {editing && (
        <Modal title="Ubah thumbnail" description={editing.item.title} onClose={() => !saving && setEditing(null)}>
          <form className="admin-form-grid" onSubmit={save}>
            <Field field={{ name: 'thumbnail', label: 'Thumbnail', type: 'media', kind: 'image', full: true }} value={editing.value} onChange={(_, value) => setEditing((c) => ({ ...c, value }))} error={fieldError} />
            <footer className="admin-modal-footer">
              {editing.item.thumbnail && <button type="button" className="admin-button is-danger-quiet" disabled={saving} onClick={() => save(null, true)} style={{ marginRight: 'auto' }}>Hapus thumbnail</button>}
              <button type="button" className="admin-button" disabled={saving} onClick={() => setEditing(null)}>Batal</button>
              <button type="submit" className="admin-button is-primary" disabled={saving}>{saving ? 'Menyimpan…' : 'Simpan'}</button>
            </footer>
          </form>
        </Modal>
      )}
    </>
  )
}

const Line = ({ label, children }) => <div className="admin-status-line"><span>{label}</span><span>{children}</span></div>

/** Status sistem: uji koneksi database MySQL dan kesiapan Cloudflare R2 (tanpa menampilkan rahasia). */
function AdminSettingsPage() {
  const [system, setSystem] = useState(null)
  const [error, setError] = useState('')
  const admin = JSON.parse(localStorage.getItem('admin_user') || 'null')

  const load = useCallback(() => {
    setError(''); setSystem(null)
    adminApi.system().then((r) => setSystem(r.data)).catch((e) => setError(e.message))
  }, [])
  useEffect(() => { load() }, [load])

  return (
    <>
      <PageHeader eyebrow="SISTEM" title="Status Sistem" description="Uji koneksi database dan konfigurasi Cloudflare R2. Nilai rahasia tidak pernah ditampilkan." actions={<button type="button" className="admin-button" onClick={load}><RefreshCw size={15} /> Uji ulang</button>} />
      {error ? <section className="admin-panel"><ErrorBlock message={error} onRetry={load} /></section> : !system ? <section className="admin-panel"><LoadingBlock label="Menguji koneksi…" /></section> : (
        <div className="admin-overview-grid">
          <section className="admin-panel admin-status-card">
            <div className="admin-panel-heading"><div><h2>Database MySQL</h2><p>Koneksi dari backend Laravel</p></div></div>
            <Line label="Status">{system.database.connected ? <b className="admin-ok">Terhubung</b> : <b className="admin-bad">Gagal terhubung</b>}</Line>
            <Line label="Driver">{system.database.driver}</Line>
            <Line label="Nama database">{system.database.name || '—'}</Line>
            {system.database.error && <p className="admin-inline-error" role="alert">{system.database.error}</p>}
            {system.content_tables && (
              <Line label="Tabel Artikel & Quiz">
                {Object.values(system.content_tables).every(Boolean) ? <b className="admin-ok">Sudah dibuat</b> : <b className="admin-bad">Belum dibuat</b>}
              </Line>
            )}
            {system.content_tables && !Object.values(system.content_tables).every(Boolean) && (
              <p className="admin-inline-error" role="alert">
                Tabel baru untuk Artikel Ilmu dan Quiz belum ada. Jalankan <code>php artisan migrate</code> di folder backend-api
                (atau impor <code>database-tambahan/tabel-konten-baru.sql</code> lewat phpMyAdmin). Ini hanya menambah tabel, data lama aman.
              </p>
            )}
            {system.content_columns && (
              <Line label="Kolom tanggal publikasi & gambar soal">
                {Object.values(system.content_columns).every(Boolean) ? <b className="admin-ok">Sudah dibuat</b> : <b className="admin-bad">Belum dibuat</b>}
              </Line>
            )}
            {system.content_columns && !Object.values(system.content_columns).every(Boolean) && (
              <p className="admin-inline-error" role="alert">
                Dua kolom baru belum ada (tanggal publikasi artikel, gambar soal quiz). Jalankan <code>php artisan migrate</code> di folder backend-api
                (atau impor <code>database-tambahan/tambah-kolom-baru.sql</code> lewat phpMyAdmin). Ini hanya menambah kolom, data lama aman.
              </p>
            )}
            <Line label="Laravel / PHP">{system.app.laravel} / {system.app.php}</Line>
            <Line label="Lingkungan">{system.app.env}{system.app.debug ? ' (debug aktif)' : ''}</Line>
            <Line label="Alamat API">{miniLemonApi.baseUrl}</Line>
            <Line label="Login sebagai">{admin?.email || '—'}</Line>
          </section>
          <section className="admin-panel admin-status-card">
            <div className="admin-panel-heading"><div><h2>Cloudflare R2</h2><p>Penyimpanan video & thumbnail</p></div></div>
            <Line label="Status">{system.r2.configured ? <b className="admin-ok">Siap dipakai</b> : <b className="admin-bad">Belum dikonfigurasi</b>}</Line>
            {!system.r2.configured && <p className="admin-inline-error">Variabel .env yang masih kosong: {system.r2.missing.join(', ')}. Lihat PANDUAN-CLOUDFLARE-R2.md, lalu jalankan <code>php artisan config:clear</code>.</p>}
            <Line label="Host publik">{system.r2.public_host || '—'}</Line>
            <Line label="Pembatasan host URL">{system.r2.allowed_hosts.length ? system.r2.allowed_hosts.join(', ') : 'Tidak ada'}</Line>
            <Line label="Maks. video / gambar">{system.r2.max_video_mb} MB / {system.r2.max_image_mb} MB</Line>
            <p className="admin-form-note">Tanpa R2 terkonfigurasi, Anda tetap dapat menempel URL video dari R2 secara manual pada form video/episode.</p>
          </section>
        </div>
      )}
    </>
  )
}

/** Modul yang belum memiliki tabel di database `minilemon`. Tidak ada data palsu / localStorage. */
function AdminPendingPage({ title, eyebrow = 'MANAJEMEN KONTEN', explanation }) {
  return (
    <>
      <PageHeader eyebrow={eyebrow} title={title} />
      <section className="admin-panel admin-pending">
        <span className="admin-prototype-mark">ML</span>
        <h2>Belum tersedia di database</h2>
        <p>{explanation}</p>
        <p>Agar tidak ada tombol yang hanya terlihat berfungsi, halaman ini sengaja tidak menampilkan form. Desain prototipenya tersimpan di <code>src/admin/_arsip-prototype</code> dan dapat disambungkan setelah tabelnya dibuat.</p>
        <Link className="admin-button is-primary" to="/admin">Kembali ke dashboard</Link>
      </section>
    </>
  )
}

export { AdminMediaPage, AdminSettingsPage, AdminPendingPage }
