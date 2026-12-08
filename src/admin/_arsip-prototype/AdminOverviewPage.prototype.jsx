import { ArrowDownRight, ArrowUpRight, BookOpen, CircleHelp, Clapperboard, Plus, Sparkles, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { simulatedGrowth } from './mockData'
import { useAdminData } from './useAdminData'
import { PageHeader, StatusBadge } from '../AdminUI'

const statCards = [
  { key: 'users', label: 'Total Pengguna', icon: Users, tone: 'violet', href: '/admin/users', change: '+12,8%' },
  { key: 'stories', label: 'Total Cerita', icon: BookOpen, tone: 'gold', href: '/admin/content/stories', change: '+4,2%' },
  { key: 'videos', label: 'Total Video', icon: Clapperboard, tone: 'blue', href: '/admin/content/videos', change: '+8,1%' },
  { key: 'quizzes', label: 'Total Quiz', icon: CircleHelp, tone: 'mint', href: '/admin/content/quizzes', change: '+6,4%' },
]

function AdminOverviewPage() {
  const { data } = useAdminData()
  const totalContent = data.stories.length + data.videos.length + data.articles.length + data.quizzes.length
  const published = [...data.stories, ...data.videos, ...data.articles, ...data.quizzes].filter((item) => item.status === 'Terbit').length
  const drafts = totalContent - published

  return (
    <>
      <PageHeader eyebrow="OVERVIEW" title="Dashboard" description="Ringkasan aktivitas MiniLemon. Seluruh angka di halaman ini adalah data simulasi." actions={<Link className="admin-button is-primary" to="/admin/content/stories"><Plus size={16} /> Konten baru</Link>} />

      <section className="admin-stat-grid">
        {statCards.map(({ key, label, icon: Icon, tone, href, change }) => (
          <Link className="admin-stat-card" to={href} key={key}>
            <div className={`admin-stat-icon is-${tone}`}><Icon size={20} /></div>
            <span className="admin-stat-label">{label}</span>
            <strong>{data[key].length.toLocaleString('id-ID')}</strong>
            <span className="admin-stat-change"><ArrowUpRight size={14} /> {change} <small>simulasi</small></span>
          </Link>
        ))}
      </section>

      <div className="admin-overview-grid">
        <section className="admin-panel admin-chart-panel">
          <div className="admin-panel-heading"><div><h2>Pertumbuhan pengguna</h2><p>12 bulan terakhir · data simulasi</p></div><span className="admin-chart-total">{data.users.length} akun</span></div>
          <div className="admin-growth-chart" aria-label="Grafik pertumbuhan pengguna simulasi">
            {simulatedGrowth.map((value, index) => <div className="admin-growth-column" key={index}><span style={{ height: `${Math.min(value, 120) / 1.2}%` }} /><small>{['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][index]}</small></div>)}
          </div>
        </section>
        <section className="admin-panel">
          <div className="admin-panel-heading"><div><h2>Status konten</h2><p>Semua jenis konten · data simulasi</p></div><Sparkles size={18} /></div>
          <div className="admin-content-summary">
            <div className="admin-summary-number"><strong>{published}</strong><span>Konten terbit</span><StatusBadge>Terbit</StatusBadge></div>
            <div className="admin-summary-number"><strong>{drafts}</strong><span>Konten dalam draf</span><StatusBadge>Draf</StatusBadge></div>
          </div>
          <div className="admin-distribution">
            {[['Cerita', data.stories.length, 'violet'], ['Video', data.videos.length, 'blue'], ['Artikel', data.articles.length, 'gold'], ['Quiz', data.quizzes.length, 'mint']].map(([label, count, tone]) => (
              <div className="admin-distribution-row" key={label}><span>{label}</span><div><i className={`is-${tone}`} style={{ width: `${Math.max(8, (count / Math.max(totalContent, 1)) * 100)}%` }} /></div><strong>{count}</strong></div>
            ))}
          </div>
        </section>
      </div>

      <div className="admin-overview-grid admin-bottom-grid">
        <section className="admin-panel">
          <div className="admin-panel-heading"><div><h2>Aktivitas terbaru</h2><p>Perubahan contoh di dashboard</p></div><ArrowDownRight size={18} /></div>
          <div className="admin-activity-list">{data.activity.map((activity) => <article key={activity.id}><span className="admin-activity-dot" /><div><strong>{activity.text}</strong><small>{activity.time} · {activity.kind}</small></div></article>)}</div>
        </section>
        <section className="admin-panel">
          <div className="admin-panel-heading"><div><h2>Akses cepat</h2><p>Kelola konten prototype</p></div></div>
          <div className="admin-quick-actions">
            {[
              ['Tambah cerita', '/admin/content/stories', BookOpen],
              ['Tambah video', '/admin/content/videos', Clapperboard],
              ['Buat quiz', '/admin/content/quizzes', CircleHelp],
              ['Lihat pengguna', '/admin/users', Users],
            ].map(([label, href, Icon]) => <Link key={href} to={href}><span><Icon size={17} /></span>{label}<Plus size={15} /></Link>)}
          </div>
        </section>
      </div>
      <p className="admin-simulated-note">PROTOTYPE MODE — MOCK DATA · Tidak ada perubahan yang dikirim ke backend.</p>
    </>
  )
}

export default AdminOverviewPage
