import { useState } from 'react'
import * as db from '../store/db'

export default function AddMemberForm({ clerkId, groupId, onMemberAdded }) {
  const [name,    setName]    = useState('')
  const [error,   setError]   = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')
    if (!name.trim()) return setError('Enter a member name')
    setLoading(true)
    try {
      const updated = db.addMemberToGroup(clerkId, groupId, name.trim())
      setName('')
      onMemberAdded(updated)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      {error && <div className="error-msg">{error}</div>}
      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 8 }}>
        <input className="form-input" placeholder="New member name…" value={name}
          onChange={e => setName(e.target.value)} style={{ flex: 1 }} />
        <button className="btn btn-secondary" disabled={loading} style={{ flexShrink: 0 }}>
          {loading ? '…' : '＋ Add'}
        </button>
      </form>
    </div>
  )
}
