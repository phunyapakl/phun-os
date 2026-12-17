import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient.js'

const COLS = 'id, title, status, workspace_id, created_at, due_date'

// วันนี้ตามเวลาเครื่อง รูปแบบ YYYY-MM-DD (ไม่ใช้ UTC กันวันเพี้ยน)
function todayStr() {
  const n = new Date()
  const p = (x) => String(x).padStart(2, '0')
  return `${n.getFullYear()}-${p(n.getMonth() + 1)}-${p(n.getDate())}`
}

// แสดงเป็น วัน/เดือน/ปี
function formatDate(s) {
  const [y, m, d] = s.split('-')
  return `${d}/${m}/${y}`
}

// เรียงงาน: มีวันที่ก่อน (ใกล้ถึงมาก่อน) → ไม่มีวันที่ไว้ท้าย → เท่ากันให้งานใหม่ขึ้นก่อน
function byDueDate(a, b) {
  if (a.due_date && b.due_date && a.due_date !== b.due_date) {
    return a.due_date < b.due_date ? -1 : 1
  }
  if (a.due_date && !b.due_date) return -1
  if (!a.due_date && b.due_date) return 1
  return b.created_at.localeCompare(a.created_at)
}

export default function Tasks() {
  const [workspaces, setWorkspaces] = useState([])
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')
  const [workspaceId, setWorkspaceId] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [filterId, setFilterId] = useState('') // '' = ทุก Workspace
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
          .select(COLS)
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
      .insert({ title: clean, workspace_id: workspaceId, due_date: dueDate || null })
      .select(COLS)
      .single()
    setSaving(false)
    if (error) {
      setError(error.message)
      return
    }
    setTasks([data, ...tasks])
    setTitle('')
    setDueDate('')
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
      .select(COLS)
      .single()
    if (error) {
      setError(error.message)
      return
    }
    setTasks(tasks.map((t) => (t.id === task.id ? data : t)))
  }

  // แก้ชื่อและ/หรือวันที่กำหนดส่ง (fields = { title, due_date })
  async function updateTask(task, fields) {
    setError('')
    const { data, error } = await supabase
      .from('tasks')
      .update(fields)
      .eq('id', task.id)
      .select(COLS)
      .single()
    if (error) {
      setError(error.message)
      return false
    }
    setTasks(tasks.map((t) => (t.id === task.id ? data : t)))
    return true
  }

  async function deleteTask(task) {
    if (!window.confirm(`ลบงาน "${task.title}" ?`)) return
    setError('')
    const { error } = await supabase
      .from('tasks')
      .update({ status: 'cancelled' })
      .eq('id', task.id)
    if (error) {
      setError(error.message)
      return
    }
    setTasks(tasks.filter((t) => t.id !== task.id))
  }

  const today = todayStr()
  const nameOf = (id) => workspaces.find((w) => w.id === id)?.name ?? ''
  const visible = filterId ? tasks.filter((t) => t.workspace_id === filterId) : tasks
  const open = visible.filter((t) => t.status !== 'done').sort(byDueDate)
  const done = visible.filter((t) => t.status === 'done')

  if (loading) return <p>กำลังโหลด…</p>

  const rowProps = { today, workspaces, onToggle: toggleDone, onUpdate: updateTask, onDelete: deleteTask }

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
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          title="วันที่กำหนดส่ง (ไม่บังคับ)"
          aria-label="วันที่กำหนดส่ง (ไม่บังคับ)"
          style={{ padding: 8 }}
        />
        <button type="submit" disabled={saving || !title.trim()} style={{ padding: '8px 16px' }}>
          {saving ? 'กำลังเพิ่ม…' : 'เพิ่มงาน'}
        </button>
      </form>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <label htmlFor="filter-ws">แสดง:</label>
        <select
          id="filter-ws"
          value={filterId}
          onChange={(e) => setFilterId(e.target.value)}
          style={{ padding: 6 }}
        >
          <option value="">ทุก Workspace</option>
          {workspaces.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name}
            </option>
          ))}
        </select>
      </div>

      {error && <p style={{ color: 'crimson' }}>เกิดข้อผิดพลาด: {error}</p>}

      {tasks.length === 0 && <p>ยังไม่มีงาน เพิ่มงานแรกได้เลย</p>}
      {tasks.length > 0 && visible.length === 0 && <p>ไม่มีงานใน Workspace นี้</p>}

      <ul style={{ listStyle: 'none', padding: 0 }}>
        {open.map((t) => (
          <TaskRow key={t.id} task={t} workspace={nameOf(t.workspace_id)} {...rowProps} />
        ))}
      </ul>

      {done.length > 0 && (
        <>
          <h3 style={{ opacity: 0.7 }}>เสร็จแล้ว ({done.length})</h3>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {done.map((t) => (
              <TaskRow key={t.id} task={t} workspace={nameOf(t.workspace_id)} {...rowProps} />
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

function TaskRow({ task, workspace, workspaces, today, onToggle, onUpdate, onDelete }) {
  const isDone = task.status === 'done'
  const isOverdue = !isDone && !!task.due_date && task.due_date < today
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(task.title)
  const [draftDate, setDraftDate] = useState(task.due_date || '')
  const [draftWs, setDraftWs] = useState(task.workspace_id)

  function startEdit() {
    setDraft(task.title)
    setDraftDate(task.due_date || '')
    setDraftWs(task.workspace_id)
    setEditing(true)
  }

  async function save() {
    const clean = draft.trim()
    const newDate = draftDate || null
    const unchanged =
      clean === task.title &&
      newDate === (task.due_date || null) &&
      draftWs === task.workspace_id
    if (!clean || unchanged) {
      cancel()
      return
    }
    const ok = await onUpdate(task, { title: clean, due_date: newDate, workspace_id: draftWs })
    if (ok) setEditing(false)
  }

  function cancel() {
    setDraft(task.title)
    setDraftDate(task.due_date || '')
    setDraftWs(task.workspace_id)
    setEditing(false)
  }

  return (
    <li
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '8px 0',
        borderBottom: '1px solid #8884',
        opacity: isDone ? 0.55 : 1,
        flexWrap: editing ? 'wrap' : 'nowrap',
      }}
    >
      <input type="checkbox" checked={isDone} onChange={() => onToggle(task)} />

      {editing ? (
        <>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') save()
              if (e.key === 'Escape') cancel()
            }}
            autoFocus
            style={{ flex: '1 1 160px', padding: 6 }}
          />
          <input
            type="date"
            value={draftDate}
            onChange={(e) => setDraftDate(e.target.value)}
            title="วันที่กำหนดส่ง (ลบวันที่ = ไม่กำหนด)"
            aria-label="วันที่กำหนดส่ง"
            style={{ padding: 6 }}
          />
          <select
            value={draftWs}
            onChange={(e) => setDraftWs(e.target.value)}
            title="ย้ายไป Workspace"
            aria-label="Workspace"
            style={{ padding: 6 }}
          >
            {workspaces.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>
          <button onClick={save}>บันทึก</button>
          <button onClick={cancel}>ยกเลิก</button>
        </>
      ) : (
        <>
          <span
            style={{
              flex: 1,
              textDecoration: isDone ? 'line-through' : 'none',
              color: isOverdue ? 'crimson' : 'inherit',
            }}
          >
            {task.title}
          </span>
          {task.due_date && (
            <small
              style={{
                color: isOverdue ? 'crimson' : 'inherit',
                fontWeight: isOverdue ? 'bold' : 'normal',
                opacity: isOverdue ? 1 : 0.7,
              }}
            >
              {isOverdue ? 'เลยกำหนด ' : 'ส่ง '}
              {formatDate(task.due_date)}
            </small>
          )}
          <small style={{ opacity: 0.7 }}>{workspace}</small>
          <button onClick={startEdit} title="แก้ไข" aria-label="แก้ไข">
            ✎
          </button>
          <button onClick={() => onDelete(task)} title="ลบ" aria-label="ลบ">
            🗑
          </button>
        </>
      )}
    </li>
  )
}
