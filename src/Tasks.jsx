import { useEffect, useState } from 'react'
import * as client from './supabaseClient'

const supabase = client.supabase ?? client.default

export default function Tasks() {
  const [workspaces, setWorkspaces] = useState([])
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')
  const [workspaceId, setWorkspaceId] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      const [ws, tk] = await Promise.all([
        supabase
          .from('workspaces')
          .select('id, name')
          .eq('is_archived', false)
          .order('sort_order'),
        supabase
          .from('tasks')
          .select('id, title, status, workspace_id, created_at')
          .neq('status', 'cancelled')
          .order('created_at', { ascending: false }),
      ])
      if (ws.error || tk.error) {
        setError((ws.error || tk.error).message)
      } else {
        setWorkspaces(ws.data)
        setTasks(tk.data)
        if (ws.data.length > 0) setWorkspaceId(ws.data[0].id)
      }
      setLoading(false)
    }
    load()
  }, [])

  async function addTask(e) {
    e.preventDefault()
    const clean = title.trim()
    if (!clean || !workspaceId) return
    setSaving(true)
    setError('')
    const { data, error } = await supabase
      .from('tasks')
      .insert({ title: clean, workspace_id: workspaceId })
      .select('id, title, status, workspace_id, created_at')
      .single()
    setSaving(false)
    if (error) {
      setError(error.message)
      return
    }
    setTasks([data, ...tasks])
    setTitle('')
  }

  async function toggleDone(task) {
    setError('')
    const isDone = task.status === 'done'
    const { data, error } = await supabase
      .from('tasks')
      .update({
        status: isDone ? 'todo' : 'done',
        completed_at: isDone ? null : new Date().toISOString(),
      })
      .eq('id', task.id)
      .select('id, title, status, workspace_id, created_at')
      .single()
    if (error) {
      setError(error.message)
      return
    }
    setTasks(tasks.map((t) => (t.id === task.id ? data : t)))
  }

  const nameOf = (id) => workspaces.find((w) => w.id === id)?.name ?? ''
  const open = tasks.filter((t) => t.status !== 'done')
  const done = tasks.filter((t) => t.status === 'done')

  if (loading) return <p>กำลังโหลด…</p>

  return (
    <div style={{ maxWidth: 560, margin: '0 auto' }}>
      <h2>งานของฉัน</h2>

      <form
        onSubmit={addTask}
        style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}
      >
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="ชื่องานใหม่"
          style={{ flex: '1 1 200px', padding: 8 }}
        />
        <select
          value={workspaceId}
          onChange={(e) => setWorkspaceId(e.target.value)}
          style={{ padding: 8 }}
        >
          {workspaces.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name}
            </option>
          ))}
        </select>
        <button type="submit" disabled={saving || !title.trim()} style={{ padding: '8px 16px' }}>
          {saving ? 'กำลังเพิ่ม…' : 'เพิ่มงาน'}
        </button>
      </form>

      {error && <p style={{ color: 'crimson' }}>เกิดข้อผิดพลาด: {error}</p>}

      {open.length === 0 && done.length === 0 && <p>ยังไม่มีงาน เพิ่มงานแรกได้เลย</p>}

      <ul style={{ listStyle: 'none', padding: 0 }}>
        {open.map((t) => (
          <TaskRow key={t.id} task={t} workspace={nameOf(t.workspace_id)} onToggle={toggleDone} />
        ))}
      </ul>

      {done.length > 0 && (
        <>
          <h3 style={{ opacity: 0.7 }}>เสร็จแล้ว ({done.length})</h3>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {done.map((t) => (
              <TaskRow key={t.id} task={t} workspace={nameOf(t.workspace_id)} onToggle={toggleDone} />
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

function TaskRow({ task, workspace, onToggle }) {
  const isDone = task.status === 'done'
  return (
    <li
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '8px 0',
        borderBottom: '1px solid #8884',
        opacity: isDone ? 0.55 : 1,
      }}
    >
      <input type="checkbox" checked={isDone} onChange={() => onToggle(task)} />
      <span style={{ flex: 1, textDecoration: isDone ? 'line-through' : 'none' }}>{task.title}</span>
      <small style={{ opacity: 0.7 }}>{workspace}</small>
    </li>
  )
}
