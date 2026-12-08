import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './LoginPage.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'
const VIEWS = ['masuk', 'daftar', 'lupa-password']
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Kirim JSON ke API. Mengembalikan { ok, status, data }.
async function postJson(path, body) {
  const response = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
  })
  let data = {}
  try {
    data = await response.json()
  } catch {
    /* respons bukan JSON */
  }
  return { ok: response.ok, status: response.status, data }
}

function messageFromApi(res, fallback) {
  if (res.status === 404) return 'Fitur ini belum tersedia di server.'
  const firstError = res.data?.errors && Object.values(res.data.errors)[0]?.[0]
  return firstError || res.data?.message || fallback
}

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.5 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" />
      <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
    </svg>
  )
}

function PasswordField({ id, value, onChange, autoComplete, invalid }) {
  const [shown, setShown] = useState(false)
  return (
    <div className="ml-pw">
      <input
        id={id}
        name="password"
        type={shown ? 'text' : 'password'}
        autoComplete={autoComplete}
        value={value}
        onChange={onChange}
        aria-invalid={invalid ? 'true' : 'false'}
      />
      <button type="button" aria-controls={id} onClick={() => setShown((s) => !s)}>
        {shown ? 'Sembunyikan' : 'Tampilkan'}
      </button>
    </div>
  )
}

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || ''

function loadGoogleScript() {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.oauth2) return resolve()
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.onload = resolve
    script.onerror = () => reject(new Error('Tidak bisa memuat Google. Periksa koneksi internet.'))
    document.head.appendChild(script)
  })
}

// Login customer dengan akun Google. Server memverifikasi token lalu mengirim token aplikasi.
function GoogleButton({ label }) {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function sendToServer(accessToken) {
    try {
      const res = await postJson('/login/google', { access_token: accessToken })
      if (!res.ok) throw new Error(messageFromApi(res, 'Login Google gagal. Coba lagi.'))
      localStorage.setItem('user_token', res.data.token)
      localStorage.setItem('user_user', JSON.stringify(res.data.user))
      navigate('/', { replace: true })
    } catch (err) {
      setError(err instanceof TypeError ? 'Tidak bisa terhubung ke server.' : err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleClick() {
    setError('')
    if (!GOOGLE_CLIENT_ID) {
      setError('Login Google belum dikonfigurasi. Isi VITE_GOOGLE_CLIENT_ID di file .env.')
      return
    }
    setLoading(true)
    try {
      await loadGoogleScript()
      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: 'openid email profile',
        callback: (response) => {
          if (response.error || !response.access_token) {
            setError('Login Google dibatalkan.')
            setLoading(false)
            return
          }
          sendToServer(response.access_token)
        },
        error_callback: () => {
          setError('Login Google dibatalkan.')
          setLoading(false)
        },
      })
      client.requestAccessToken()
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  return (
    <>
      <button className="ml-google" type="button" onClick={handleClick} disabled={loading}>
        <GoogleIcon />
        {loading ? 'Membuka Google...' : label}
      </button>
      {error && <div className="ml-alert" role="alert">{error}</div>}
    </>
  )
}

function MasukForm() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setApiError('')
    const next = {}
    if (!EMAIL_RE.test(email.trim())) next.email = 'Masukkan email yang valid, contoh: nama@email.com.'
    if (!password) next.password = 'Kata sandi wajib diisi.'
    setErrors(next)
    if (Object.keys(next).length) return

    setLoading(true)
    try {
      const res = await postJson('/login', { email: email.trim(), password })
      if (!res.ok) throw new Error(messageFromApi(res, 'Login gagal. Periksa email dan kata sandi.'))

      const { token, user } = res.data
      const storage = remember ? localStorage : sessionStorage
      const other = remember ? sessionStorage : localStorage

      if (user?.role === 'admin') {
        // Dashboard admin membaca admin_token dari localStorage.
        localStorage.setItem('admin_token', token)
        localStorage.setItem('admin_user', JSON.stringify(user))
        navigate('/admin', { replace: true })
      } else {
        storage.setItem('user_token', token)
        storage.setItem('user_user', JSON.stringify(user))
        other.removeItem('user_token')
        other.removeItem('user_user')
        navigate('/', { replace: true })
      }
    } catch (err) {
      setApiError(err instanceof TypeError ? 'Tidak bisa terhubung ke server.' : err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} noValidate>
        {apiError && <div className="ml-alert" role="alert">{apiError}</div>}
        <div className="ml-field">
          <label htmlFor="m-email">Email</label>
          <input
            id="m-email" name="email" type="email" autoComplete="email" placeholder="nama@email.com"
            value={email} onChange={(e) => setEmail(e.target.value)}
            aria-invalid={errors.email ? 'true' : 'false'}
          />
          <p className="ml-err">{errors.email}</p>
        </div>
        <div className="ml-field">
          <div className="ml-row">
            <label htmlFor="m-pw">Kata sandi</label>
            <a className="ml-link" href="#lupa-password">Lupa kata sandi?</a>
          </div>
          <PasswordField
            id="m-pw" value={password} onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password" invalid={errors.password}
          />
          <p className="ml-err">{errors.password}</p>
        </div>
        <label className="ml-check">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          Ingat saya di perangkat ini
        </label>
        <button className="ml-primary" type="submit" disabled={loading}>
          {loading ? 'Memproses...' : 'Masuk'}
        </button>
      </form>
      <div className="ml-or">atau</div>
      <GoogleButton label="Masuk dengan Google" />
      <p className="ml-switch">Belum punya akun? <a className="ml-link" href="#daftar">Buat akun</a></p>
    </>
  )
}

function DaftarForm() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ nama: '', email: '', password: '', setuju: false })
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [done, setDone] = useState(false)
  const [loading, setLoading] = useState(false)
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  async function handleSubmit(event) {
    event.preventDefault()
    setApiError('')
    const next = {}
    if (!form.nama.trim()) next.nama = 'Nama lengkap wajib diisi.'
    if (!EMAIL_RE.test(form.email.trim())) next.email = 'Masukkan email yang valid, contoh: nama@email.com.'
    if (form.password.length < 8) next.password = 'Kata sandi minimal 8 karakter.'
    if (!form.setuju) next.setuju = 'Centang persetujuan untuk melanjutkan.'
    setErrors(next)
    if (Object.keys(next).length) return

    setLoading(true)
    try {
      const res = await postJson('/register', {
        name: form.nama.trim(), email: form.email.trim(), password: form.password,
      })
      if (!res.ok) throw new Error(messageFromApi(res, 'Pendaftaran gagal. Coba lagi.'))
      if (res.data?.token) {
        // Setelah daftar langsung masuk sebagai customer.
        localStorage.setItem('user_token', res.data.token)
        localStorage.setItem('user_user', JSON.stringify(res.data.user))
        navigate('/', { replace: true })
        return
      }
      setDone(true)
    } catch (err) {
      setApiError(err instanceof TypeError ? 'Tidak bisa terhubung ke server.' : err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {done && <div className="ml-sent" role="status">Akun berhasil dibuat. Silakan masuk.</div>}
      <form onSubmit={handleSubmit} noValidate>
        {apiError && <div className="ml-alert" role="alert">{apiError}</div>}
        <div className="ml-field">
          <label htmlFor="d-nama">Nama lengkap</label>
          <input id="d-nama" name="nama" type="text" autoComplete="name" value={form.nama} onChange={set('nama')} aria-invalid={errors.nama ? 'true' : 'false'} />
          <p className="ml-err">{errors.nama}</p>
        </div>
        <div className="ml-field">
          <label htmlFor="d-email">Email</label>
          <input id="d-email" name="email" type="email" autoComplete="email" placeholder="nama@email.com" value={form.email} onChange={set('email')} aria-invalid={errors.email ? 'true' : 'false'} />
          <p className="ml-err">{errors.email}</p>
        </div>
        <div className="ml-field">
          <label htmlFor="d-pw">Kata sandi</label>
          <PasswordField id="d-pw" value={form.password} onChange={set('password')} autoComplete="new-password" invalid={errors.password} />
          <p className="ml-hint">Minimal 8 karakter.</p>
          <p className="ml-err">{errors.password}</p>
        </div>
        <label className="ml-check">
          <input type="checkbox" checked={form.setuju} onChange={set('setuju')} />
          Saya setuju dengan Syarat Layanan dan Kebijakan Privasi
        </label>
        <p className="ml-err">{errors.setuju}</p>
        <button className="ml-primary" type="submit" disabled={loading}>
          {loading ? 'Memproses...' : 'Buat akun'}
        </button>
      </form>
      <div className="ml-or">atau</div>
      <GoogleButton label="Daftar dengan Google" />
      <p className="ml-switch">Sudah punya akun? <a className="ml-link" href="#masuk">Masuk</a></p>
    </>
  )
}

function LupaForm() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [apiError, setApiError] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setApiError('')
    if (!EMAIL_RE.test(email.trim())) {
      setError('Masukkan email yang valid, contoh: nama@email.com.')
      return
    }
    setError('')
    setLoading(true)
    try {
      // Endpoint /forgot-password belum ada di backend; disiapkan untuk sistem login (Ramzi).
      const res = await postJson('/forgot-password', { email: email.trim() })
      if (!res.ok) throw new Error(messageFromApi(res, 'Gagal mengirim tautan. Coba lagi.'))
      setSent(true)
    } catch (err) {
      setApiError(err instanceof TypeError ? 'Tidak bisa terhubung ke server.' : err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {sent && (
        <div className="ml-sent" role="status">
          Tautan sudah dikirim. Cek kotak masuk dan folder spam. Tautan berlaku 30 menit.
        </div>
      )}
      <form onSubmit={handleSubmit} noValidate>
        {apiError && <div className="ml-alert" role="alert">{apiError}</div>}
        <div className="ml-field">
          <label htmlFor="l-email">Email</label>
          <input id="l-email" name="email" type="email" autoComplete="email" placeholder="nama@email.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={error ? 'true' : 'false'} />
          <p className="ml-err">{error}</p>
        </div>
        <button className="ml-primary" type="submit" disabled={loading}>
          {loading ? 'Mengirim...' : sent ? 'Kirim ulang tautan' : 'Kirim tautan'}
        </button>
      </form>
    </>
  )
}

function currentView() {
  const h = window.location.hash.replace('#', '')
  return VIEWS.includes(h) ? h : 'masuk'
}

// Satu halaman untuk login customer dan admin (/login, /masuk, /admin/login).
function LoginPage() {
  const [view, setView] = useState(currentView)

  useEffect(() => {
    const onHash = () => setView(currentView())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  return (
    <div className="ml-page">
      <header>
        <div className="ml-nav">
          <a className="ml-logo" href="#masuk"><span>🍋</span>Minilemon</a>
          <Link className="ml-home" to="/">Beranda</Link>
        </div>
      </header>

      <main>
        <i className="ml-planet ml-p1" /><i className="ml-planet ml-p2" />
        <div className="ml-rocket" aria-hidden="true">🚀</div>

        {view === 'masuk' && (
          <section className="ml-view" aria-labelledby="t-masuk">
            <span className="ml-chip">Halo Explorer!</span>
            <h1 id="t-masuk">Masuk ke <em>Minilemon</em></h1>
            <p className="ml-sub">Lanjutkan petualangan belajarmu.</p>
            <MasukForm />
          </section>
        )}

        {view === 'daftar' && (
          <section className="ml-view" aria-labelledby="t-daftar">
            <span className="ml-chip">Explorer baru</span>
            <h1 id="t-daftar">Buat akun <em>Minilemon</em></h1>
            <p className="ml-sub">Gabung dan jelajahi cerita, ilmu, video, dan quiz.</p>
            <DaftarForm />
          </section>
        )}

        {view === 'lupa-password' && (
          <section className="ml-view" aria-labelledby="t-lupa">
            <a className="ml-link ml-back" href="#masuk">&larr; Kembali ke halaman masuk</a><br />
            <span className="ml-chip">Tenang, Explorer!</span>
            <h1 id="t-lupa">Lupa <em>kata sandi?</em></h1>
            <p className="ml-sub">Masukkan email akunmu. Kami kirim tautan untuk membuat kata sandi baru.</p>
            <LupaForm />
          </section>
        )}
      </main>
    </div>
  )
}

export default LoginPage
