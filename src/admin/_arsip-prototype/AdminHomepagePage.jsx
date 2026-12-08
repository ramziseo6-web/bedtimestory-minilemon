import { useState } from 'react'
import { ArrowDown, ArrowUp, Eye, Pencil, Save, EyeOff } from 'lucide-react'
import { useAdminData } from './useAdminData'
import { EmptyState, Field, ImageThumb, Modal, PageHeader } from '../AdminUI'

const sectionFields = {
  hero: [
    { name: 'headline', label: 'Headline', required: true }, { name: 'subtitle', label: 'Subjudul' },
    { name: 'description', label: 'Deskripsi', type: 'textarea' }, { name: 'cta', label: 'Teks CTA' },
    { name: 'background', label: 'Gambar latar' },
  ],
  stories: [{ name: 'count', label: 'Jumlah kartu ditampilkan', type: 'number', min: 1, max: 12 }],
}

function collectionFor(section, data) {
  if (section.id === 'stories') return data.stories
  if (section.id === 'science') return data.articles
  return data.videos
}

function previewItemsFor(section, data) {
  const collection = collectionFor(section, data)
  const selected = section.itemIds.map((id) => collection.find((item) => item.id === id)).filter(Boolean)
  if (section.id === 'stories') return selected.slice(0, Number(section.count) || selected.length)
  if (section.id === 'videos') {
    const featured = data.videos.find((video) => video.id === section.featuredId)
    return [...(featured ? [featured] : []), ...selected.filter((item) => item.id !== featured?.id)]
  }
  return selected
}

function AdminHomepagePage() {
  const { data, setData } = useAdminData()
  const [selected, setSelected] = useState(null)
  const [draft, setDraft] = useState(null)
  const [preview, setPreview] = useState(null)

  const changeDraft = (key, value) => setDraft((current) => ({ ...current, [key]: value }))
  const saveSection = (event) => {
    event.preventDefault()
    setData((current) => ({ ...current, homepage: current.homepage.map((section) => section.id === selected.id ? draft : section) }))
    setSelected(null)
    setDraft(null)
  }
  const toggleSection = (section) => setData((current) => ({ ...current, homepage: current.homepage.map((item) => item.id === section.id ? { ...item, visible: !item.visible } : item) }))
  const moveSection = (index, direction) => setData((current) => {
    const next = [...current.homepage]
    const target = index + direction
    if (target < 0 || target >= next.length) return current
    ;[next[index], next[target]] = [next[target], next[index]]
    return { ...current, homepage: next }
  })
  const openEditor = (section) => { setSelected(section); setDraft(JSON.parse(JSON.stringify(section))) }
  const toggleItem = (id) => changeDraft('itemIds', draft.itemIds.includes(id) ? draft.itemIds.filter((itemId) => itemId !== id) : [...draft.itemIds, id])
  const moveItem = (index, direction) => {
    const next = [...draft.itemIds]
    const target = index + direction
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    changeDraft('itemIds', next)
  }
  const changeFeature = (index, key, value) => changeDraft('features', draft.features.map((feature, i) => i === index ? { ...feature, [key]: value } : feature))
  const removeFeature = (index) => changeDraft('features', draft.features.filter((_, i) => i !== index))

  return (
    <>
      <PageHeader eyebrow="MANAJEMEN WEBSITE" title="Tampilan Homepage" description="Atur urutan, visibilitas, dan isi bagian homepage. Perubahan hanya di data prototype." />
      <div className="admin-homepage-callout"><strong>Preview aman</strong><span>Perubahan di sini tidak mengubah homepage publik.</span></div>
      <div className="admin-home-sections">
        {data.homepage.map((section, index) => <article className={`admin-home-section${section.visible ? '' : ' is-hidden'}`} key={section.id}>
          <div className="admin-home-order"><span>{String(index + 1).padStart(2, '0')}</span><button type="button" className="admin-icon-button" aria-label="Pindah ke atas" disabled={!index} onClick={() => moveSection(index, -1)}><ArrowUp size={16} /></button><button type="button" className="admin-icon-button" aria-label="Pindah ke bawah" disabled={index === data.homepage.length - 1} onClick={() => moveSection(index, 1)}><ArrowDown size={16} /></button></div>
          <div className="admin-home-section-copy"><span className="admin-eyebrow">BAGIAN {String(index + 1).padStart(2, '0')}</span><h2>{section.title}</h2><p>{section.id === 'hero' ? section.headline : section.id === 'features' ? `${section.features.length} fitur` : `${section.itemIds.length} pilihan konten`}</p></div>
          <span className={`admin-visibility${section.visible ? '' : ' is-off'}`}>{section.visible ? 'Tampil' : 'Disembunyikan'}</span>
          <div className="admin-row-actions"><button type="button" className="admin-icon-button" title="Pratinjau" aria-label="Pratinjau" onClick={() => setPreview(section)}><Eye size={16} /></button><button type="button" className="admin-icon-button" title="Edit" aria-label="Edit" onClick={() => openEditor(section)}><Pencil size={16} /></button><button type="button" className="admin-icon-button" title="Tampilkan/sembunyikan" aria-label="Tampilkan atau sembunyikan bagian" onClick={() => toggleSection(section)}>{section.visible ? <EyeOff size={16} /> : <Eye size={16} />}</button></div>
        </article>)}
      </div>

      {selected && draft && <Modal title={`Edit ${selected.title}`} description="Perubahan akan tersimpan di prototype homepage." onClose={() => { setSelected(null); setDraft(null) }} wide>
        <form className="admin-form-grid" onSubmit={saveSection}>
          <Field field={{ name: 'visible', label: 'Bagian ditampilkan', type: 'checkbox' }} value={draft.visible} onChange={changeDraft} />
          {draft.id === 'hero' && <>
            {sectionFields.hero.map((field) => <Field key={field.name} field={field} value={draft[field.name]} onChange={changeDraft} />)}
            {draft.background && <ImageThumb src={draft.background} alt="Pratinjau gambar hero" className="admin-home-image-preview" />}
          </>}
          {['stories', 'science', 'videos'].includes(draft.id) && <>
            {draft.id === 'stories' && sectionFields.stories.map((field) => <Field key={field.name} field={field} value={draft[field.name]} onChange={changeDraft} />)}
            {draft.id === 'videos' && <Field field={{ name: 'featuredId', label: 'Video unggulan', type: 'select', options: data.videos.map((video) => video.id), optionLabels: data.videos.map((video) => video.title) }} value={draft.featuredId} onChange={changeDraft} />}
            <section className="admin-home-choice-list">
              <h3>Pilih konten dan urutkan</h3>
              {collectionFor(draft, data).map((item) => <label className="admin-choice" key={item.id}><input type="checkbox" checked={draft.itemIds.includes(item.id)} onChange={() => toggleItem(item.id)} /><span>{item.title}</span><small>{item.status}</small></label>)}
              {!collectionFor(draft, data).length && <EmptyState />}
              <div className="admin-selected-order"><strong>Urutan pilihan</strong>{draft.itemIds.map((id, index) => {
                const item = collectionFor(draft, data).find((candidate) => candidate.id === id)
                return item && <div key={id}><span>{index + 1}. {item.title}</span><button type="button" className="admin-icon-button" aria-label="Pindah ke atas" disabled={!index} onClick={() => moveItem(index, -1)}><ArrowUp size={15} /></button><button type="button" className="admin-icon-button" aria-label="Pindah ke bawah" disabled={index === draft.itemIds.length - 1} onClick={() => moveItem(index, 1)}><ArrowDown size={15} /></button></div>
              })}</div>
            </section>
          </>}
          {draft.id === 'features' && <section className="admin-feature-editor">{draft.features.map((feature, index) => <div className="admin-feature-edit-row" key={`${feature.title}-${index}`}>
            <Field field={{ name: 'title', label: 'Judul fitur' }} value={feature.title} onChange={(_, value) => changeFeature(index, 'title', value)} />
            <Field field={{ name: 'description', label: 'Deskripsi', type: 'textarea' }} value={feature.description} onChange={(_, value) => changeFeature(index, 'description', value)} />
            <Field field={{ name: 'icon', label: 'Ikon' }} value={feature.icon} onChange={(_, value) => changeFeature(index, 'icon', value)} />
            <button type="button" className="admin-button is-danger-quiet" onClick={() => removeFeature(index)}>Hapus fitur</button>
          </div>)}<button type="button" className="admin-button is-quiet" onClick={() => changeDraft('features', [...draft.features, { title: '', description: '', icon: '' }])}>Tambah fitur</button></section>}
          <footer className="admin-modal-footer"><button type="button" className="admin-button" onClick={() => { setSelected(null); setDraft(null) }}>Batal</button><button type="submit" className="admin-button is-primary"><Save size={16} /> Simpan perubahan</button></footer>
        </form>
      </Modal>}
      {preview && <Modal title={`Pratinjau · ${preview.title}`} onClose={() => setPreview(null)} wide>
        <div className="admin-home-preview">
          {!preview.visible && <p className="admin-preview-alert">Bagian ini sedang disembunyikan dari homepage.</p>}
          {preview.id === 'hero' && <><ImageThumb src={preview.background} alt="Latar hero" className="admin-home-image-preview" /><h3>{preview.headline}</h3><strong>{preview.subtitle}</strong><p>{preview.description}</p><button className="admin-button is-primary" type="button">{preview.cta}</button></>}
          {['stories', 'science', 'videos'].includes(preview.id) && <div className="admin-preview-card-list">{previewItemsFor(preview, data).map((item) => <article key={item.id}><ImageThumb src={item.thumbnail} alt={item.title} /><strong>{item.title}{preview.id === 'videos' && item.id === preview.featuredId ? ' · Unggulan' : ''}</strong></article>)}</div>}
          {preview.id === 'features' && preview.features.map((feature) => <article className="admin-preview-feature" key={feature.title}><strong>{feature.title}</strong><p>{feature.description}</p><small>Ikon: {feature.icon}</small></article>)}
        </div>
      </Modal>}
    </>
  )
}

export default AdminHomepagePage
