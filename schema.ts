import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { BookOpen, LayoutDashboard, Users, LogIn, LogOut, Settings } from 'lucide-react'

export default function Navbar() {
  const { user, signOut } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const isActive = (p: string) => location.pathname === p ? 'text-sage font-medium' : 'text-ink/60 hover:text-ink'

  const handleSignOut = async () => { await signOut(); navigate('/') }

  return (
    <nav className="bg-white border-b border-cream-dark sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-sage rounded-md flex items-center justify-center">
            <BookOpen size={14} className="text-white" />
          </div>
          <span className="font-display text-sm font-semibold text-ink hidden sm:block">学習相談サポート</span>
        </Link>
        <div className="flex items-center gap-1">
          <NavLink to="/dashboard" icon={<LayoutDashboard size={14}/>} label="ダッシュボード" active={isActive('/dashboard')}/>
          <NavLink to="/la-list" icon={<Users size={14}/>} label="LA一覧" active={isActive('/la-list')}/>
          {(user?.role==='la'||user?.role==='admin') && <NavLink to="/la" icon={<Settings size={14}/>} label="LA管理" active={isActive('/la')}/>}
          {user?.role==='admin' && <NavLink to="/admin" icon={<Settings size={14}/>} label="管理者" active={isActive('/admin')}/>}
        </div>
        <div className="flex items-center gap-2">
          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-xs text-ink/50 hidden sm:block">{user.name}</span>
              <button onClick={handleSignOut} className="flex items-center gap-1.5 text-xs text-ink/50 hover:text-ink transition-colors">
                <LogOut size={14}/><span className="hidden sm:block">ログアウト</span>
              </button>
            </div>
          ) : (
            <Link to="/login" className="flex items-center gap-1.5 text-xs btn-primary py-1.5 px-3">
              <LogIn size={13}/><span>ログイン</span>
            </Link>
          )}
        </div>
      </div>
    </nav>
  )
}

function NavLink({ to, icon, label, active }: { to: string; icon: React.ReactNode; label: string; active: string }) {
  return (
    <Link to={to} className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md transition-colors ${active}`}>
      {icon}<span className="hidden sm:block">{label}</span>
    </Link>
  )
}
