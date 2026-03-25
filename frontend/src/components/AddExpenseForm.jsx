import { useState } from 'react'
import * as db from '../store/db'

export default function AddExpenseForm({ clerkId, groupId, members, onExpenseAdded }) {
  const [description, setDescription] = useState('')
  const [payers,      setPayers]      = useState([{ person: '', amount: '' }])
  const [splitBetween,setSplitBetween]= useState([])
  const [splitAll,    setSplitAll]    = useState(true)
  const [error,       setError]       = useState('')
  const [success,     setSuccess]     = useState('')

  const totalPaid  = payers.reduce((s, p) => s + (parseFloat(p.amount) || 0), 0)
  const splitCount = splitAll ? members.length : splitBetween.length
  const perPerson  = splitCount > 0 ? totalPaid / splitCount : 0

  const updatePayer = (i, field, value) => {
    const updated = [...payers]; updated[i][field] = value; setPayers(updated)
  }
  const addPayer    = () => setPayers([...payers, { person: '', amount: '' }])
  const removePayer = (i) => { if (payers.length > 1) setPayers(payers.filter((_, idx) => idx !== i)) }
  const toggleMember = (m) => setSplitBetween(prev => prev.includes(m) ? prev.filter(x => x !== m) : [...prev, m])

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    if (!description.trim())    return setError('Description is required')
    if (totalPaid <= 0)         return setError('Total amount must be greater than 0')
    for (const p of payers) {
      if (!p.person)                          return setError('Select a person for each payer')
      if (!p.amount || parseFloat(p.amount) <= 0) return setError('Enter a valid amount for each payer')
    }
    const names = payers.map(p => p.person)
    if (new Set(names).size !== names.length) return setError('Same person cannot appear twice in payers')
    const finalSplit = splitAll ? members : splitBetween
    if (finalSplit.length === 0)              return setError('Select at least one person to split with')

    try {
      db.createExpense(clerkId, {
        groupId,
        description,
        amount: totalPaid,
        paidBy: payers.map(p => ({ person: p.person, amount: parseFloat(p.amount) })),
        splitBetween: finalSplit,
      })
      setDescription(''); setPayers([{ person: '', amount: '' }]); setSplitBetween([]); setSplitAll(true)
      setSuccess('Expense added!')
      setTimeout(() => setSuccess(''), 2500)
      onExpenseAdded()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {error   && <div className="error-msg">{error}</div>}
      {success && <div className="success-msg">✓ {success}</div>}

      <div className="form-group">
        <label className="form-label">Description</label>
        <input className="form-input" placeholder='e.g. "Hotel booking"'
          value={description} onChange={e => setDescription(e.target.value)} />
      </div>

      <div className="form-group">
        <label className="form-label">Who paid?</label>
        <p style={{ fontSize: '0.78rem', color: '#aaa', marginBottom: 10 }}>Add multiple payers if needed</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 110px 32px', gap: 8, marginBottom: 6 }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--ink-light)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Person</span>
          <span style={{ fontSize: '0.72rem', color: 'var(--ink-light)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Amount (₹)</span>
          <span></span>
        </div>
        {payers.map((payer, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 110px 32px', gap: 8, marginBottom: 8, alignItems: 'center' }}>
            <select className="form-select" value={payer.person} onChange={e => updatePayer(i, 'person', e.target.value)}>
              <option value="">Select…</option>
              {members.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
            <input className="form-input" type="number" min="0.01" step="0.01" placeholder="0.00"
              value={payer.amount} onChange={e => updatePayer(i, 'amount', e.target.value)} />
            <button type="button" className="btn btn-ghost"
              style={{ padding: '6px', fontSize: '1rem', color: payers.length === 1 ? '#ddd' : '#999' }}
              onClick={() => removePayer(i)} disabled={payers.length === 1}>×</button>
          </div>
        ))}
        <button type="button" className="btn btn-secondary btn-sm" onClick={addPayer} style={{ marginBottom: 4 }}>
          ＋ Add another payer
        </button>
        {totalPaid > 0 && (
          <div style={{ background: 'var(--accent-light)', border: '1px solid rgba(232,83,58,0.2)', borderRadius: 'var(--radius-sm)', padding: '8px 12px', marginTop: 10, fontSize: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--ink-light)' }}>Total across {payers.length} payer{payers.length > 1 ? 's' : ''}</span>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', color: 'var(--accent)' }}>₹{totalPaid.toFixed(2)}</span>
          </div>
        )}
      </div>

      <div className="form-group">
        <label className="form-label">Split between</label>
        <label className="checkbox-item" style={{ marginBottom: 10, display: 'flex' }}>
          <input type="checkbox" checked={splitAll} onChange={e => { setSplitAll(e.target.checked); if (e.target.checked) setSplitBetween([]) }} />
          <span className={`checkmark ${splitAll ? 'checked' : ''}`}>{splitAll ? '✓' : ''}</span>
          <span>Split equally among all ({members.length})</span>
        </label>
        {!splitAll && (
          <div className="checkbox-grid">
            {members.map(member => (
              <label key={member} className={`checkbox-item ${splitBetween.includes(member) ? 'checked' : ''}`}>
                <input type="checkbox" checked={splitBetween.includes(member)} onChange={() => toggleMember(member)} />
                <span className={`checkmark ${splitBetween.includes(member) ? 'checked' : ''}`}>{splitBetween.includes(member) ? '✓' : ''}</span>
                {member}
              </label>
            ))}
          </div>
        )}
        {totalPaid > 0 && splitCount > 0 && (
          <p style={{ fontSize: '0.8rem', color: '#aaa', marginTop: 8 }}>
            ₹{perPerson.toFixed(2)} per person ({splitCount} {splitAll ? 'members' : 'selected'})
          </p>
        )}
      </div>

      <button className="btn btn-primary btn-full">✦ Add Expense</button>
    </form>
  )
}
