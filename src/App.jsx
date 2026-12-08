import { Route, Routes } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import CeritaDetailPage from './pages/CeritaDetailPage'
import CeritaPage from './pages/CeritaPage'
import Home from './pages/Home'
import IlmuPage from './pages/IlmuPage'
import QuizPage from './pages/QuizPage'
import QuizPlayPage from './pages/QuizPlayPage'
import TentangPage from './pages/TentangPage'
import VideoPage from './pages/VideoPage'
import AdminLoginPage from './pages/AdminLoginPage'
import AdminDashboardPage from './pages/AdminDashboardPage'
import AdminLayout from './admin/AdminLayout'
import AdminResourcePage from './admin/AdminResourcePage'
import { AdminMediaPage, AdminSettingsPage } from './admin/AdminUtilityPages'
import AdminHomepagePage from './admin/AdminHomepagePage'

function App() {
  return (
    <Routes>
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/masuk" element={<AdminLoginPage />} />
      <Route path="/login" element={<AdminLoginPage />} />

      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboardPage />} />
        <Route path="users" element={<AdminResourcePage key="users" pathname="/admin/users" />} />
        <Route path="content/stories" element={<AdminResourcePage key="content/stories" pathname="/admin/content/stories" />} />
        <Route path="content/videos" element={<AdminResourcePage key="content/videos" pathname="/admin/content/videos" />} />
        <Route path="content/articles" element={<AdminResourcePage key="content/articles" pathname="/admin/content/articles" />} />
        <Route path="content/quizzes" element={<AdminResourcePage key="content/quizzes" pathname="/admin/content/quizzes" />} />
        <Route path="content/categories" element={<AdminResourcePage key="content/categories" pathname="/admin/content/categories" />} />
        <Route path="website/homepage" element={<AdminHomepagePage />} />
        <Route path="media" element={<AdminMediaPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
      </Route>

      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/cerita" element={<CeritaPage />} />
        <Route path="/cerita/:id" element={<CeritaDetailPage />} />
        <Route path="/ilmu" element={<IlmuPage />} />
        <Route path="/video" element={<VideoPage />} />
        <Route path="/quiz" element={<QuizPage />} />
        <Route path="/quiz/:categoryId" element={<QuizPlayPage />} />
        <Route path="/tentang" element={<TentangPage />} />
      </Route>
    </Routes>
  )
}

export default App
