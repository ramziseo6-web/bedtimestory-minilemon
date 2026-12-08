import { useEffect, useMemo, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  BookOpen, ChevronLeft, ChevronRight, CircleHelp, Clapperboard,
  FileText, FolderOpen, Globe2, LayoutDashboard, LogOut, Menu, Search,
  Settings, Sparkles, UserRound, Users, X, Bell,
} from 'lucide-react'
import { ADMIN_TOKEN_KEY, ADMIN_UNAUTHORIZED_EVENT, ADMIN_USER_KEY, adminApi, miniLemonApi } from '../lib/miniLemonApi'
import { LoadingBlock, Modal, ToastProvider } from './AdminUI'
import { AdminSystemContext } from './adminContexts'
import './admin.css'

const navigation = [
  { heading: 'OVERVIEW', links: [{ label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true }] },
  { heading: 'USER MANAGEMENT', links: [{ label: 'Data Pengguna', to: '/admin/users', icon: Users }] },
  { heading: 'CONTENT MANAGEMENT', links: [
    { label: 'Cerita & Episode', to: '/admin/content/stories', icon: BookOpen },
    { label: 'Video Pengetahuan', to: '/admin/content/videos', icon: Clapperboard },
    { label: 'Artikel Ilmu', to: '/admin/content/articles', icon: FileText },
    { label: 'Quiz', to: '/admin/content/quizzes', icon: CircleHelp },
    { label: 'Kategori', to: '/admin/content/categories', icon: FolderOpen },
  ] },
  { heading: 'WEBSITE MANAGEMENT', links: [
    { label: 'Tampilan Homepage', to: '/admin/website/homepage', icon: Globe2 },
    { label: 'Thumbnail & Media', to: '/admin/media', icon: Sparkles },
  ] },
  { heading: 'SYSTEM', links: [{ label: 'Status Sistem', to: '/admin/settings', icon: Settings }] },
]

const pageNames = Object.fromEntries(navigation.flatMap((group) => group.links.map((link) => [link.to, link.label])))

function AdminSidebar({ collapsed, onToggle, mobileOpen, closeMobile, onLogout }) {
  return (
    <>
      {mobileOpen && <button className="admin-drawer-scrim" type="button" aria-label="Tutup menu" onClick={closeMobile} />}
      <aside className={`admin-sidebar${collapsed ? ' is-collapsed' : ''}${mobileOpen ? ' is-mobile-open' : ''}`}>
        <div className="admin-brand">
          <Link to="/admin" className="admin-brand-link" aria-label="MiniLemon Admin, Dashboard">
            <span className="admin-brand-mark">M</span><span className="admin-brand-copy"><strong>MINILEMON</strong><small>ADMIN CONSOLE</small></span>
          </Link>
          <button type="button" className="admin-icon-button admin-mobile-close" aria-label="Tutup navigasi" onClick={closeMobile}><X size={18} /></button>
        </div>
        <div className="admin-prototype-tag"><i className="admin-live-dot" /><span>TERHUBUNG KE DATABASE</span></div>
        <nav className="admin-navigation" aria-label="Navigasi dashboard">
          {navigation.map((group) => <div className="admin-nav-group" key={group.heading}>
            <p className="admin-nav-heading">{group.heading}</p>
            {group.links.map(({ label, to, icon: Icon, end }) => <NavLink key={to} to={to} end={end} title={collapsed ? label : undefined} onClick={closeMobile} className={({ isActive }) => `admin-nav-link${isActive ? ' is-active' : ''}`}>
              <Icon size={18} /><span>{label}</span>{to === '/admin' && <i className="admin-nav-active-dot" />}
            </NavLink>)}
          </div>)}
        </nav>
        <div className="admin-sidebar-bottom">
          <Link to="/" className="admin-back-to-site"><Globe2 size={17} /><span>Lihat website</span></Link>
          <button type="button" className="admin-logout" onClick={onLogout}><LogOut size={17} /><span>Keluar</span></button>
        </div>
        <button type="button" className="admin-collapse-button" aria-label={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'} onClick={onToggle}>{collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}</button>
      </aside>
    </>
  )
}

function AdminAccess() {
  const navigate = useNavigate()
  const location = useLocation()
  const [admin, setAdmin] = useState(null)
  const [authError, setAuthError] = useState('')
  const [retry, setRetry] = useState(0)
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [profileModal, setProfileModal] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [system, setSystem] = useState(null)
  const [activity, setActivity] = useState(null)
  const [pageSearch, setPageSearch] = useState('')
  const pageMatches = useMemo(() => {
    const term = pageSearch.trim().toLowerCase()
    return term ? Object.entries(pageNames).filter(([, label]) => label.toLowerCase().includes(term)).slice(0, 5) : []
  }, [pageSearch])
  const title = pageNames[location.pathname] || 'Dashboard'
  const breadcrumb = useMemo(() => location.pathname.split('/').filter(Boolean).map((part) => part.replaceAll('-', ' ')), [location.pathname])

  useEffect(() => {
    let active = true
    async function verifyAdmin() {
      const token = localStorage.getItem('admin_token')
      if (!token) {
        navigate('/admin/login', { replace: true })
        return
      }
      setAuthError('')
      try {
        const response = await miniLemonApi.me(token)
        const user = response?.data ?? response?.user ?? response
        if (user?.role !== 'admin') {
          localStorage.removeItem('admin_token')
          localStorage.removeItem('admin_user')
          navigate('/admin/login', { replace: true })
          return
        }
        if (active) {
          localStorage.setItem('admin_user', JSON.stringify(user))
          setAdmin(user)
        }
      } catch (error) {
        if (!active) return
        if ([401, 403].includes(error.status)) {
          localStorage.removeItem('admin_token')
          localStorage.removeItem('admin_user')
          navigate('/admin/login', { replace: true })
          return
        }
        setAuthError(error.message || 'Tidak dapat memverifikasi sesi admin.')
      }
    }
    verifyAdmin()
    return () => { active = false }
  }, [navigate, retry])

  useEffect(() => {
    const onUnauthorized = () => {
      localStorage.removeItem(ADMIN_TOKEN_KEY)
      localStorage.removeItem(ADMIN_USER_KEY)
      navigate('/admin/login', { replace: true })
    }
    window.addEventListener(ADMIN_UNAUTHORIZED_EVENT, onUnauthorized)
    return () => window.removeEventListener(ADMIN_UNAUTHORIZED_EVENT, onUnauthorized)
  }, [navigate])

  useEffect(() => {
    if (!admin) return
    adminApi.system().then((response) => setSystem(response.data)).catch(() => setSystem(null))
  }, [admin])

  const openNotifications = async () => {
    setNotificationsOpen(true)
    setActivity(null)
    try {
      const response = await adminApi.stats()
      setActivity(response.data.recent)
    } catch (error) {
      setActivity({ error: error.message })
    }
  }

  const submitPageSearch = (event) => {
    event.preventDefault()
    if (pageMatches[0]) {
      navigate(pageMatches[0][0])
      setPageSearch('')
    }
  }

  async function logout() {
    const token = localStorage.getItem('admin_token')
    try {
      if (token) await miniLemonApi.logout(token)
    } catch (error) {
      console.error('Logout backend gagal; sesi admin lokal tetap dihapus.', error)
    } finally {
      localStorage.removeItem('admin_token')
      localStorage.removeItem('admin_user')
      navigate('/admin/login', { replace: true })
    }
  }

  if (!admin) return (
    <div className="admin-auth-state">
      <div className="admin-auth-card">
        <span className="admin-brand-mark">M</span>
        {authError ? <><h1>Sesi admin belum dapat diverifikasi</h1><p>{authError}</p><button className="admin-button is-primary" type="button" onClick={() => setRetry((value) => value + 1)}>Coba lagi</button><Link to="/login" className="admin-auth-back">Kembali ke login</Link></> : <><h1>Memeriksa akses admin</h1><p>Memverifikasi sesi melalui server MiniLemon…</p></>}
      </div>
    </div>
  )

  return (
    <ToastProvider><AdminSystemContext.Provider value={{ system }}>
      <div className={`minilemon-admin admin-shell${collapsed ? ' is-collapsed' : ''}`}>
        <AdminSidebar collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} mobileOpen={mobileOpen} closeMobile={() => setMobileOpen(false)} onLogout={logout} />
        <div className="admin-main-column">
          <header className="admin-topbar">
            <button type="button" className="admin-icon-button admin-menu-toggle" aria-label="Buka navigasi" onClick={() => setMobileOpen(true)}><Menu size={19} /></button>
            <div className="admin-breadcrumbs"><Link to="/admin">Admin</Link>{breadcrumb.slice(1).map((part, index) => <span key={`${part}-${index}`}>/ <strong>{index === breadcrumb.length - 2 ? title : part}</strong></span>)}</div>
            <div className="admin-topbar-actions">
              <form className="admin-topbar-search" onSubmit={submitPageSearch}><Search size={16} /><input placeholder="Cari halaman..." aria-label="Cari halaman" value={pageSearch} onChange={(event) => setPageSearch(event.target.value)} />{pageMatches.length > 0 && <div className="admin-search-results">{pageMatches.map(([to, label]) => <button type="button" key={to} onClick={() => { navigate(to); setPageSearch('') }}>{label}</button>)}</div>}</form>
              <button type="button" className="admin-icon-button admin-notification-button" aria-label="Notifikasi" onClick={openNotifications}><Bell size={18} /><i /></button>
              <div className="admin-profile-wrap">
                <button type="button" className="admin-profile-button" aria-expanded={profileOpen} onClick={() => setProfileOpen((value) => !value)}>
                  <span className="admin-profile-avatar">{(admin.name || admin.email || 'A').slice(0, 1).toUpperCase()}</span>
                  <span className="admin-profile-copy"><strong>{admin.name || 'Administrator'}</strong><small>Administrator</small></span>
                  <ChevronRight size={15} />
                </button>
                {profileOpen && <div className="admin-profile-menu"><button type="button" onClick={() => { setProfileOpen(false); setProfileModal(true) }}><UserRound size={15} /> Profil</button><Link to="/admin/settings" onClick={() => setProfileOpen(false)}><Settings size={15} /> Pengaturan</Link><button type="button" onClick={logout}><LogOut size={15} /> Keluar</button></div>}
              </div>
            </div>
          </header>
          <main className="admin-content">
            <Outlet />
          </main>
        </div>
      </div>
      {profileModal && <Modal title="Profil administrator" onClose={() => setProfileModal(false)}><dl className="admin-detail-list"><div><dt>Nama</dt><dd>{admin.name || 'Administrator'}</dd></div><div><dt>Email</dt><dd>{admin.email || '—'}</dd></div><div><dt>Role</dt><dd>{admin.role}</dd></div><div><dt>Status akses</dt><dd>Terverifikasi oleh server</dd></div></dl></Modal>}
      {notificationsOpen && <Modal title="Aktivitas terbaru" description="Perubahan terakhir pada cerita, episode, dan video (dari database)." onClose={() => setNotificationsOpen(false)}>
        {activity === null ? <LoadingBlock /> : activity.error ? <p className="admin-inline-error" role="alert">{activity.error}</p> : !activity.length ? <p className="admin-form-note">Belum ada aktivitas.</p> : <div className="admin-activity-list">{activity.map((item) => <article key={`${item.kind}-${item.id}`}><span className="admin-activity-dot" /><div><strong>{item.title}</strong><small>{item.kind} {item.action} · {new Date(item.updated_at).toLocaleString('id-ID')}</small></div></article>)}</div>}
      </Modal>}
    </AdminSystemContext.Provider></ToastProvider>
  )
}

function AdminLayout() {
  return <AdminAccess />
}

export default AdminLayout
