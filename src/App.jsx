import { useEffect, useState } from 'react'
import { supabase, configMissing } from './supabaseClient.js'
import Login from './Login.jsx'
import Tasks from './Tasks.jsx'

export default function App() {
  const [session, setSession] = useState(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    if (configMissing) {
      setChecking(false)
      return
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setChecking(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  if (configMissing) {
    return (
      <div style={{ padding: 24, fontFamily: 'system-ui, sans-serif' }}>
        <h2>ยังไม่ได้ตั้งค่า Supabase</h2>
        <p>ต้องใส่ VITE_SUPABASE_URL และ VITE_SUPABASE_ANON_KEY ก่อน</p>
      </div>
    )
  }

  if (checking) return <div style={{ padding: 24 }}>กำลังโหลด...</div>

  if (!session) return <Login />

  return (
    <div style={{ padding: 24, fontFamily: 'system-ui, sans-serif' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 8,
          maxWidth: 560,
          margin: '0 auto 16px',
        }}
      >
        <h1 style={{ margin: 0 }}>PHUN OS</h1>
        <div>
          <small>{session.user.email}</small>{' '}
          <button onClick={() => supabase.auth.signOut()}>ออกจากระบบ</button>
        </div>
      </div>
      <Tasks />
    </div>
  )
}
