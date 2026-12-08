import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AlertCircle, CheckCircle2, Image as ImageIcon, Loader2, PlayCircle, Plus, Trash2, UploadCloud, X, XCircle } from 'lucide-react'
import { uploadFileToR2 } from '../lib/miniLemonApi'
import { ToastContext, useAdminSystem } from './adminContexts'

export function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="admin-page-heading">
      <div>
        <p className="admin-eyebrow">{eyebrow || 'MINILEMON ADMIN'}</p>
        <h1>{title}</h1>
        {description && <p className="admin-page-description">{description}</p>}
      </div>
      {actions && <div className="admin-heading-actions">{actions}</div>}
    </div>
  )
}

export function StatusBadge({ children }) {
  const status = String(children || '').toLowerCase()
  return <span className={`admin-status is-${status.replace(/\s+/g, '-')}`}>{children}</span>
}

function ThumbImage({ src, alt }) {
  const [failed, setFailed] = useState(false)
  return failed ? <ImageIcon size={20} /> : <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />
}

export function ImageThumb({ src, alt = '', className = '' }) {
  const valid = typeof src === 'string' && /^(\/|https?:\/\/|data:image\/|blob:)/i.test(src)
  return (
    <span className={`admin-image-thumb ${className}`}>
      {/* key=src: status "gagal dimuat" direset saat URL diganti */}
      {valid ? <ThumbImage key={src} src={src} alt={alt} /> : <ImageIcon size={20} />}
    </span>
  )
}

// Tumpukan dialog: tombol Esc hanya menutup dialog yang paling atas (mis. konfirmasi di atas pengelola episode).
const modalStack = []

export function Modal({ title, description, onClose, children, wide = false }) {
  const closeRef = useRef(onClose)
  useEffect(() => { closeRef.current = onClose })
  useEffect(() => {
    const token = {}
    modalStack.push(token)
    const closeOnEscape = (event) => {
      if (event.key === 'Escape' && modalStack[modalStack.length - 1] === token) closeRef.current()
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      window.removeEventListener('keydown', closeOnEscape)
      modalStack.splice(modalStack.indexOf(token), 1)
    }
  }, [])

  return (
    <div className="admin-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className={`admin-modal${wide ? ' is-wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby="admin-modal-title">
        <header className="admin-modal-header">
          <div>
            <h2 id="admin-modal-title">{title}</h2>
            {description && <p>{description}</p>}
          </div>
          <button type="button" className="admin-icon-button" aria-label="Tutup" onClick={onClose}><X size={18} /></button>
        </header>
        {children}
      </section>
    </div>
  )
}

export function EmptyState({ title = 'Belum ada data', description = 'Coba ubah pencarian atau tambahkan data baru.' }) {
  return <div className="admin-empty"><AlertCircle size={22} /><strong>{title}</strong><span>{description}</span></div>
}

export function LoadingBlock({ label = 'Memuat data…' }) {
  return <div className="admin-empty" role="status"><Loader2 size={22} className="admin-spin" /><strong>{label}</strong></div>
}

export function ErrorBlock({ message, onRetry }) {
  return (
    <div className="admin-empty" role="alert">
      <XCircle size={22} color="#d65b69" />
      <strong>Data tidak dapat dimuat</strong>
      <span>{message}</span>
      {onRetry && <button type="button" className="admin-button" onClick={onRetry}>Coba lagi</button>}
    </div>
  )
}

export function Pagination({ page, pageCount, onChange, total }) {
  if (pageCount <= 1) return total ? <div className="admin-pagination"><span>{total} data</span></div> : null
  return (
    <div className="admin-pagination">
      <span>Halaman {page} dari {pageCount}{total ? ` · ${total} data` : ''}</span>
      <div>
        <button type="button" className="admin-button is-quiet" disabled={page <= 1} onClick={() => onChange(page - 1)}>Sebelumnya</button>
        <button type="button" className="admin-button is-quiet" disabled={page >= pageCount} onClick={() => onChange(page + 1)}>Berikutnya</button>
      </div>
    </div>
  )
}

/** Dialog konfirmasi (dipakai sebelum menghapus data). */
export function ConfirmDialog({ title, message, confirmLabel = 'Hapus', busy = false, onConfirm, onCancel }) {
  return (
    <Modal title={title} onClose={busy ? () => {} : onCancel}>
      <p className="admin-confirm-text">{message}</p>
      <footer className="admin-modal-footer">
        <button type="button" className="admin-button" disabled={busy} onClick={onCancel}>Batal</button>
        <button type="button" className="admin-button is-danger" disabled={busy} onClick={onConfirm}>{busy ? 'Memproses…' : confirmLabel}</button>
      </footer>
    </Modal>
  )
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const counter = useRef(0)
  const dismiss = useCallback((toastId) => setToasts((list) => list.filter((item) => item.id !== toastId)), [])
  const push = useCallback((type, message) => {
    counter.current += 1
    const toastId = counter.current
    setToasts((list) => [...list, { id: toastId, type, message }])
    setTimeout(() => dismiss(toastId), type === 'error' ? 7000 : 3800)
  }, [dismiss])
  const value = useMemo(() => ({ success: (m) => push('success', m), error: (m) => push('error', m) }), [push])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="admin-toast-stack" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className={`admin-toast is-${toast.type}`} role={toast.type === 'error' ? 'alert' : 'status'}>
            {toast.type === 'error' ? <XCircle size={16} /> : <CheckCircle2 size={16} />}
            <span>{toast.message}</span>
            <button type="button" aria-label="Tutup pesan" onClick={() => dismiss(toast.id)}><X size={14} /></button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

const VIDEO_TYPES = ['video/mp4', 'video/webm']
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

/**
 * Isian URL media. kind="video": uji pemutaran URL + unggah ke R2. kind="image": pratinjau + unggah ke R2.
 * File diunggah langsung dari browser ke Cloudflare R2; yang disimpan hanya URL-nya.
 */
function MediaUrlField({ field, value, onChange, error, onVideoMeta }) {
  const { system } = useAdminSystem()
  const r2 = system?.r2
  const kind = field.kind === 'video' ? 'video' : 'thumbnail'
  const [progress, setProgress] = useState(null)
  const [message, setMessage] = useState(null)
  const [testing, setTesting] = useState(false)
  const [showPlayer, setShowPlayer] = useState(false)

  const pickFile = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setMessage(null)
    const allowed = kind === 'video' ? VIDEO_TYPES : IMAGE_TYPES
    if (!allowed.includes(file.type)) {
      setMessage({ type: 'error', text: kind === 'video' ? 'Pilih file MP4 atau WebM.' : 'Pilih file gambar JPG, PNG, WebP, atau GIF.' })
      return
    }
    try {
      setProgress(0)
      const url = await uploadFileToR2(file, kind, setProgress)
      onChange(field.name, url)
      setMessage({ type: 'success', text: 'Berhasil diunggah ke Cloudflare R2. URL sudah diisi — klik Simpan untuk menyimpan ke database.' })
    } catch (uploadError) {
      setMessage({ type: 'error', text: uploadError.message })
    } finally {
      setProgress(null)
    }
  }

  const testUrl = () => {
    if (!value) return
    setTesting(true)
    setMessage(null)
    const probe = document.createElement('video')
    probe.preload = 'metadata'
    const finish = (result) => { setTesting(false); setMessage(result); probe.removeAttribute('src'); probe.load() }
    probe.onloadedmetadata = () => {
      const seconds = Number.isFinite(probe.duration) ? probe.duration : 0
      onVideoMeta?.(seconds)
      const minutes = Math.floor(seconds / 60)
      finish({ type: 'success', text: `Video dapat dimuat${seconds ? ` · durasi ${minutes} mnt ${Math.round(seconds % 60)} dtk` : ''}.` })
    }
    probe.onerror = () => finish({ type: 'error', text: 'Video tidak dapat dimuat dari URL ini. Periksa alamat, izin akses publik bucket, dan formatnya (MP4/H.264).' })
    probe.src = value
  }

  const accept = (kind === 'video' ? VIDEO_TYPES : IMAGE_TYPES).join(',')
  const uploading = progress !== null

  return (
    <div className={`admin-field${field.full ? ' admin-field-full' : ''}`}>
      <span>{field.label}{field.required && <i> *</i>}</span>
      <input
        id={`field-${field.name}`} name={field.name} type="text" inputMode="url" required={field.required}
        placeholder={field.placeholder || (kind === 'video' ? 'https://pub-xxxx.r2.dev/videos/judul.mp4' : 'https://… atau /assets/…')}
        value={value ?? ''} onChange={(event) => { setMessage(null); onChange(field.name, event.target.value) }}
      />
      <div className="admin-media-actions">
        <label className={`admin-file-input${!r2?.configured || uploading ? ' is-disabled' : ''}`} title={r2?.configured ? '' : 'Cloudflare R2 belum dikonfigurasi (lihat halaman Pengaturan)'}>
          <UploadCloud size={13} /> {uploading ? `Mengunggah ${progress}%` : 'Unggah ke R2'}
          <input type="file" accept={accept} disabled={!r2?.configured || uploading} onChange={pickFile} aria-label={`Unggah ${field.label} ke Cloudflare R2`} />
        </label>
        {kind === 'video' && (
          <>
            <button type="button" className="admin-file-input" disabled={!value || testing} onClick={testUrl}>{testing ? 'Menguji…' : 'Uji URL'}</button>
            <button type="button" className="admin-file-input" disabled={!value} onClick={() => setShowPlayer((v) => !v)}><PlayCircle size={13} /> {showPlayer ? 'Tutup pemutar' : 'Putar'}</button>
          </>
        )}
      </div>
      {uploading && <div className="admin-progress" aria-label="Progres unggah"><i style={{ width: `${progress}%` }} /></div>}
      {message && <small className={message.type === 'error' ? 'admin-field-error' : 'admin-field-ok'}>{message.text}</small>}
      {kind === 'video' && showPlayer && value && <video className="admin-video-preview" src={value} controls preload="metadata" />}
      {kind === 'thumbnail' && value && <ImageThumb src={value} alt="Pratinjau thumbnail" className="is-preview" />}
      {field.hint && <small>{field.hint}</small>}
      {error && <small className="admin-field-error">{error}</small>}
    </div>
  )
}

/** Daftar bagian materi: tiap bagian = judul + isi. Dipakai pada form Artikel Ilmu. */
function SectionsField({ field, value, onChange, error }) {
  const sections = Array.isArray(value) ? value : []
  const update = (index, patch) => onChange(field.name, sections.map((section, i) => (i === index ? { ...section, ...patch } : section)))
  return (
    <div className="admin-field admin-field-full">
      <span>{field.label}</span>
      <div className="admin-sections">
        {sections.map((section, index) => (
          <div className="admin-section-card" key={index}>
            <div className="admin-section-head">
              <strong>Bagian {index + 1}</strong>
              <button type="button" className="admin-icon-button is-danger" aria-label={`Hapus bagian ${index + 1}`} onClick={() => onChange(field.name, sections.filter((_, i) => i !== index))}><Trash2 size={15} /></button>
            </div>
            <input aria-label={`Judul bagian ${index + 1}`} placeholder="Judul bagian" value={section.heading ?? ''} onChange={(event) => update(index, { heading: event.target.value })} />
            <textarea aria-label={`Isi bagian ${index + 1}`} rows={3} placeholder="Isi bagian" value={section.text ?? ''} onChange={(event) => update(index, { text: event.target.value })} />
          </div>
        ))}
        <button type="button" className="admin-button" onClick={() => onChange(field.name, [...sections, { heading: '', text: '' }])}><Plus size={15} /> Tambah bagian</button>
      </div>
      {field.hint && <small>{field.hint}</small>}
      {error && <small className="admin-field-error">{error}</small>}
    </div>
  )
}

export function Field({ field, value, onChange, error, onVideoMeta }) {
  if (field.type === 'sections') return <SectionsField field={field} value={value} onChange={onChange} error={error} />
  if (field.type === 'media') return <MediaUrlField field={field} value={value} onChange={onChange} error={error} onVideoMeta={onVideoMeta} />

  const common = {
    id: `field-${field.name}`,
    name: field.name,
    required: field.required,
    value: value ?? '',
    onChange: (event) => onChange(field.name, event.target.value),
    placeholder: field.placeholder || '',
    disabled: field.disabled,
  }

  let control
  if (field.type === 'textarea') {
    control = <textarea {...common} rows={field.rows || 3} />
  } else if (field.type === 'select') {
    control = (
      <select {...common}>
        <option value="">Pilih {field.label.toLowerCase()}</option>
        {(field.options || []).map((option, index) => <option key={option} value={option}>{field.optionLabels?.[index] || option}</option>)}
      </select>
    )
  } else if (field.type === 'checkbox') {
    control = <input id={common.id} name={common.name} type="checkbox" checked={Boolean(value)} onChange={(event) => onChange(field.name, event.target.checked)} />
  } else {
    control = <input {...common} type={field.type || 'text'} min={field.min} max={field.max} maxLength={field.maxLength} />
  }

  return (
    <label className={`admin-field${field.type === 'checkbox' ? ' is-checkbox' : ''}${field.full ? ' admin-field-full' : ''}`} htmlFor={common.id}>
      <span>{field.label}{field.required && <i> *</i>}</span>
      {control}
      {field.hint && <small>{field.hint}</small>}
      {error && <small className="admin-field-error">{error}</small>}
    </label>
  )
}
