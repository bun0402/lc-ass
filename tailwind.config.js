import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { api } from '../lib/api'

interface User { role: string }

export default function AuthCallback() {
  const navigate = useNavigate()
  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session) {
        try {
          const user = await api.post<User>('/users', {})
          if (user.role === 'admin') navigate('/admin')
          else if (user.role === 'la') navigate('/la')
          else navigate('/')
        } catch { navigate('/') }
      } else { navigate('/') }
    })
  }, [])
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <p className="text-sm text-ink/50">ログイン処理中...</p>
    </div>
  )
}
