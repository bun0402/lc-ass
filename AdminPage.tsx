import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './hooks/useAuth'
import Navbar from './components/Navbar'
import TopPage from './pages/TopPage'
import ConsultPage from './pages/ConsultPage'
import DashboardPage from './pages/DashboardPage'
import LAListPage from './pages/LAListPage'
import LAPage from './pages/LAPage'
import AdminPage from './pages/AdminPage'
import RatePage from './pages/RatePage'
import LoginPage from './pages/LoginPage'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<TopPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/consult" element={<ConsultPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/la-list" element={<LAListPage />} />
              <Route path="/la" element={<LAPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/rate/:token" element={<RatePage />} />
            </Routes>
          </main>
          <footer className="text-center py-6 text-xs text-ink/30 border-t border-cream-dark">
            ラーニングコモンズ 学習相談サポートシステム © {new Date().getFullYear()}
          </footer>
        </div>
      </BrowserRouter>
    </AuthProvider>
  )
}
