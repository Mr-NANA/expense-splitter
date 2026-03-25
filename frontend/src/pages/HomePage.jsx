import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useUser, UserButton } from '@clerk/clerk-react'
import * as db from '../store/db'

export default function HomePage() {
  const { user } = useUser()
  const clerkId  = user?.id

  const [groups,      setGroups]      = useState([])
  const [showForm,    setShowForm]    = useState(false)
  const [groupName,   setGroupName]   = useState('')
  const [membersInput,setMembersInput]= useState('')
  const [creating,    setCreating]    = useState(false)
  const [formError,   setFormError]   = useState('')

  useEffect(() => {
    if (clerkId) setGroups(db.getGroups(clerkId))
  }, [clerkId])

  const handleCreate = (e) => {
    e.preventDefault()
    setFormError('')
    if (!groupName.trim()) return setFormError('Group name is required')
    const members = membersInput.split(',').map(m => m.trim()).filter(Boolean)
    if (members.length < 2) return setFormError('Add at least 2 members (comma-separated)')
    setCreating(true)
    try {
      db.createGroup(clerkId, { name: groupName, members })
      setGroups(db.getGroups(clerkId))
      setGroupName('')
      setMembersInput('')
      setShowForm(false)
    } catch (err) {
      setFormError(err.message)
    } finally {
      setCreating(false)
    }
  }

  const handleDelete = (e, id) => {
    e.preventDefault()
    e.stopPropagation()
    if (!confirm('Delete this group and all its expenses?')) return
    db.deleteGroup(clerkId, id)
    setGroups(db.getGroups(clerkId))
  }

  return (
    <div className="page page-enter">
      <nav className="navbar">
        <div className="container">
          <span className="navbar-brand">
            <span className="navbar-logo">💸</span>
            <span>
              <div className="navbar-title">SplitEase</div>
              <div className="navbar-subtitle">Expense Splitter</div>
            </span>
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ color: '#aaa', fontSize: '0.85rem' }}>
              👤 {user?.firstName || user?.emailAddresses?.[0]?.emailAddress}
            </span>
            <button className="btn btn-primary btn-sm" onClick={() => setShowForm(s => !s)}>
              {showForm ? '✕ Cancel' : '＋ New Group'}
            </button>
            <UserButton afterSignOutUrl="/" />
          </div>
        </div>
      </nav>

      <div className="hero">
        <div className="container">
          <div className="hero-eyebrow">✦ Smart Splitting</div>
          <h1>Split expenses,<br /><em>not friendships.</em></h1>
          <p>Track shared costs, calculate who owes what, and settle up.</p>
          <div className="stats-row" style={{ maxWidth: 480, marginTop: 32 }}>
            <div className="stat-box">
              <span className="stat-value">{groups.length}</span>
              <span className="stat-label">Groups</span>
            </div>
            <div className="stat-box">
              <span className="stat-value">{groups.reduce((s, g) => s + g.members.length, 0)}</span>
              <span className="stat-label">Members</span>
            </div>
            <div className="stat-box">
              <span className="stat-value">{groups.reduce((s, g) => s + (db.getExpenses(clerkId, g._id).length), 0)}</span>
              <span className="stat-label">Expenses</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container" style={{ paddingTop: 32, paddingBottom: 60 }}>
        {showForm && (
          <div className="card fade-up" style={{ maxWidth: 540, marginBottom: 32 }}>
            <div className="card-header">
              <span className="card-title">🏷️ Create New Group</span>
            </div>
            {formError && <div className="error-msg">{formError}</div>}
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label className="form-label">Group Name</label>
                <input className="form-input" placeholder='e.g. "Goa Trip 2025"'
                  value={groupName} onChange={e => setGroupName(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Members <span style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(comma-separated)</span></label>
                <input className="form-input" placeholder='e.g. "Alice, Bob, Carol, Dave"'
                  value={membersInput} onChange={e => setMembersInput(e.target.value)} />
                <p style={{ fontSize: '0.78rem', marginTop: 5, color: '#aaa' }}>At least 2 members. You can add more later.</p>
              </div>
              <button className="btn btn-primary btn-full" disabled={creating}>
                {creating ? 'Creating...' : '✦ Create Group'}
              </button>
            </form>
          </div>
        )}

        {groups.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🏕️</div>
            <h3 style={{ marginBottom: 8 }}>No groups yet</h3>
            <p>Create your first group to start splitting expenses.</p>
            <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setShowForm(true)}>
              ＋ Create Group
            </button>
          </div>
        ) : (
          <>
            <div className="section-label">Your Groups</div>
            <div className="groups-grid">
              {groups.map(group => (
                <Link key={group._id} className="group-card" to={`/group/${group._id}`}>
                  <div className="group-card-name">{group.name}</div>
                  <div className="group-card-meta">
                    <span>👥 {group.members.length} members</span>
                    <span>📅 {new Date(group.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                  </div>
                  <div className="member-chips">
                    {group.members.slice(0, 5).map(m => <span key={m} className="member-chip">{m}</span>)}
                    {group.members.length > 5 && <span className="member-chip">+{group.members.length - 5}</span>}
                  </div>
                  <button className="btn btn-ghost btn-sm" style={{ marginTop: 12, color: '#ccc' }}
                    onClick={(e) => handleDelete(e, group._id)}>
                    🗑 Delete
                  </button>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
