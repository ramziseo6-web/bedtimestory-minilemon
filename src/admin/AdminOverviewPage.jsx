import { useCallback, useEffect, useState } from 'react'
import { BookOpen, Clapperboard, Film, Plus, Sparkles, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { adminApi } from '../lib/miniLemonApi'
import { ErrorBlock, LoadingBlock, PageHeader, StatusBadge } from './AdminUI'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const KIND_LABEL = { story: 'Cerita', episode: 'Episode', video: 'Video' }

function AdminOverviewPage() {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(() => {
    setError('')
    setStats(null)
    adminApi.stats().then((response) => setStats(response.data)).catch((e) => setError(e.message))
  }, [])
  useEffect(() => { load() }, [load])

  const actions = <Link className="admin-button is-primary" to="/admin/content/stories"><Plus size={16} /> Konten baru</Link>
  if (error) return <><PageHeader eyebrow="OVERVIEW" title="Dashboard" actions={actions} /><section className="admin-panel"><ErrorBlock message={error} onRetry={load} /></section></>
  if (!stats) return <><PageHeader eyebrow="OVERVIEW" title="Dashboard" actions={actions} /><section className="admin-panel"><LoadingBlock label="Memuat statistik dari database…" /></section></>

  const { totals, registrations, categories, recent } = stats
  const maxRegistrations = Math.max(1, ...registrations.map((item) => item.count))
  const totalContent = totals.stories + totals.videos
  const published = totals.stories_published + totals.videos_published
  const drafts = totals.stories_draft + totals.videos_draft
  const cards = [
    { label: 'Total Pengguna', value: totals.users, note: `${totals.admins} admin`, icon: Users, tone: 'violet', href: '/admin/users' },
    { label: 'Total Cerita', value: totals.stories, note: `${totals.stories_published} terbit`, icon: BookOpen, tone: 'gold', href: '/admin/content/stories' },
    { label: 'Total Episode', value: totals.episodes, note: `${totals.episodes_with_video} berisi video`, icon: Film, tone: 'mint', href: '/admin/content/stories' },
    { label: 'Total Video', value: totals.videos, note: `${totals.videos_published} terbit`, icon: Clapperboard, tone: 'blue', href: '/admin/content/videos' },
  ]
  const distribution = [['Cerita', totals.stories, 'violet'], ['Episode', totals.episodes, 'mint'], ['Video', totals.videos, 'blue'], ['Artikel', totals.articles ?? 0, 'gold'], ['Soal quiz', totals.quiz_questions ?? 0, 'violet'], ['Kategori', totals.categories, 'gold']]
  const distributionMax = Math.max(1, ...distribution.map((row) => row[1]))

  return (
    <>
      <PageHeader eyebrow="OVERVIEW" title="Dashboard" description="Ringkasan data langsung dari database MiniLemon." actions={actions} />

      <section className="admin-stat-grid">
        {cards.map(({ label, value, note, icon: Icon, tone, href }) => (
          <Link className="admin-stat-card" to={href} key={label}>
            <div className={`admin-stat-icon is-${tone}`}><Icon size={20} /></div>
            <span className="admin-stat-label">{label}</span>
            <strong>{value.toLocaleString('id-ID')}</strong>
            <span className="admin-stat-change">{note}</span>
          </Link>
        ))}
      </section>

      <div className="admin-overview-grid">
        <section className="admin-panel admin-chart-panel">
          <div className="admin-panel-heading"><div><h2>Pendaftaran akun</h2><p>12 bulan terakhir · dari tabel users</p></div><span className="admin-chart-total">{totals.users} akun</span></div>
          <div className="admin-growth-chart" aria-label="Grafik pendaftaran akun per bulan">
            {registrations.map((item) => (
              <div className="admin-growth-column" key={item.month} title={`${item.month}: ${item.count} akun`}>
                <span style={{ height: `${(item.count / maxRegistrations) * 100}%` }} />
                <small>{MONTHS[Number(item.month.slice(5, 7)) - 1]}</small>
              </div>
            ))}
          </div>
        </section>
        <section className="admin-panel">
          <div className="admin-panel-heading"><div><h2>Status konten</h2><p>Cerita dan video</p></div><Sparkles size={18} /></div>
          <div className="admin-content-summary">
            <div className="admin-summary-number"><strong>{published}</strong><span>Konten terbit</span><StatusBadge>Terbit</StatusBadge></div>
            <div className="admin-summary-number"><strong>{drafts}</strong><span>Konten draf</span><StatusBadge>Draf</StatusBadge></div>
          </div>
          <div className="admin-distribution">
            {distribution.map(([label, count, tone]) => (
              <div className="admin-distribution-row" key={label}><span>{label}</span><div><i className={`is-${tone}`} style={{ width: `${Math.max(count ? 6 : 0, (count / distributionMax) * 100)}%` }} /></div><strong>{count}</strong></div>
            ))}
          </div>
          {totalContent === 0 && <p className="admin-form-note">Belum ada cerita atau video.</p>}
        </section>
      </div>

      <div className="admin-overview-grid admin-bottom-grid">
        <section className="admin-panel">
          <div className="admin-panel-heading"><div><h2>Aktivitas terbaru</h2><p>Perubahan terakhir di database</p></div></div>
          {recent.length ? (
            <div className="admin-activity-list">
              {recent.map((item) => (
                <article key={`${item.kind}-${item.id}`}><span className="admin-activity-dot" /><div><strong>{item.title}</strong><small>{KIND_LABEL[item.kind]}{item.parent ? ` · ${item.parent}` : ''} {item.action} · {new Date(item.updated_at).toLocaleString('id-ID')}</small></div></article>
              ))}
            </div>
          ) : <p className="admin-form-note">Belum ada aktivitas.</p>}
        </section>
        <section className="admin-panel">
          <div className="admin-panel-heading"><div><h2>Pemakaian kategori</h2><p>Jumlah konten per kategori</p></div></div>
          <div className="admin-distribution">
            {categories.map((category) => (
              <div className="admin-distribution-row" key={category.id}><span title={category.name}>{category.name}</span><div><i className={category.type === 'story' ? '' : 'is-blue'} style={{ width: `${Math.max(category.count ? 8 : 0, (category.count / Math.max(1, ...categories.map((c) => c.count))) * 100)}%` }} /></div><strong>{category.count}</strong></div>
            ))}
          </div>
          <div className="admin-quick-actions" style={{ marginTop: 18 }}>
            <Link to="/admin/content/stories"><span><BookOpen size={17} /></span>Tambah cerita<Plus size={15} /></Link>
            <Link to="/admin/content/videos"><span><Clapperboard size={17} /></span>Tambah video<Plus size={15} /></Link>
          </div>
        </section>
      </div>
    </>
  )
}

export default AdminOverviewPage
