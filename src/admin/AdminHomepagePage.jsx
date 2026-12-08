import { useEffect, useState } from 'react'
import { Eye, EyeOff, RefreshCw, Save } from 'lucide-react'
import { adminApi } from '../lib/miniLemonApi'
import { useToast } from './adminContexts'
import { ErrorBlock, LoadingBlock, PageHeader } from './AdminUI'

const DEFAULT_SECTIONS = [
  { slug: 'hero', label: 'Hero / Beranda', visible: true, position: 1 },
  { slug: 'portal', label: 'Portal Minilemon', visible: true, position: 2 },
  { slug: 'stories', label: 'Cerita', visible: true, position: 3 },
  { slug: 'science', label: 'Ilmu Pengetahuan', visible: true, position: 4 },
  { slug: 'videos', label: 'Video Pengetahuan', visible: true, position: 5 },
  { slug: 'features', label: 'Keunggulan Minilemon', visible: true, position: 6 },
]

function AdminHomepagePage() {
  const toast = useToast()
  const [sections, setSections] = useState(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let active = true
    adminApi.homepageSections()
      .then((response) => { if (active) { setSections(response?.data || []); setError('') } })
      .catch((requestError) => { if (active) setError(requestError.message) })
    return () => { active = false }
  }, [reload])

  const toggle = (slug) => setSections((current) => current.map((section) =>
    section.slug === slug ? { ...section, visible: !section.visible } : section,
  ))

  const save = async () => {
    setSaving(true)
    try {
      const response = await adminApi.saveHomepageSections(sections.map((section, index) => ({
        slug: section.slug,
        visible: section.visible,
        position: index + 1,
      })))
      setSections(response?.data || sections)
      toast.success('Pengaturan homepage berhasil disimpan.')
    } catch (saveError) {
      toast.error(saveError.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="MANAJEMEN WEBSITE"
        title="Tampilan Homepage"
        description="Atur bagian mana yang ditampilkan pada homepage publik Minilemon. Konten cerita, artikel, dan video tetap mengikuti data yang sudah diterbitkan."
        actions={<button type="button" className="admin-button" onClick={() => setReload((value) => value + 1)}><RefreshCw size={15} /> Muat ulang</button>}
      />
      {error ? <section className="admin-panel"><ErrorBlock message={error} onRetry={() => setReload((value) => value + 1)} /></section> : !sections ? <section className="admin-panel"><LoadingBlock /></section> : (
        <section className="admin-panel">
          <div className="admin-panel-heading"><div><h2>Bagian Homepage</h2><p>Bagian yang dinonaktifkan tidak akan ditampilkan di website publik.</p></div></div>
          <div className="admin-media-list">
            {sections.map((section) => (
              <article key={section.slug} className="admin-media-card">
                <div className="admin-media-info"><strong>{section.label}</strong><small>{section.visible ? 'Ditampilkan pada homepage' : 'Disembunyikan dari homepage'}</small></div>
                <button type="button" className={`admin-button ${section.visible ? '' : 'is-quiet'}`} aria-pressed={section.visible} onClick={() => toggle(section.slug)}>
                  {section.visible ? <><Eye size={15} /> Tampil</> : <><EyeOff size={15} /> Sembunyikan</>}
                </button>
              </article>
            ))}
          </div>
          <div className="admin-modal-footer" style={{ marginTop: 18 }}>
            <button type="button" className="admin-button is-primary" disabled={saving || !sections.length} onClick={save}><Save size={15} /> {saving ? 'Menyimpan…' : 'Simpan Pengaturan'}</button>
          </div>
        </section>
      )}
    </>
  )
}

export default AdminHomepagePage
