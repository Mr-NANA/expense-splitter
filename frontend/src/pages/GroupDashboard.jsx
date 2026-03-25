import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useUser } from '@clerk/clerk-react'
import * as db from '../store/db'
import AddMemberForm    from '../components/AddMemberForm'
import AddExpenseForm   from '../components/AddExpenseForm'
import ExpenseList      from '../components/ExpenseList'
import BalanceSummary   from '../components/BalanceSummary'

export default function GroupDashboard() {
  const { groupId }  = useParams()
  const { user }     = useUser()
  const clerkId      = user?.id

  const [group,          setGroup]          = useState(null)
  const [expenses,       setExpenses]       = useState([])
  const [settlements,    setSettlements]    = useState(null)
  const [activeTab,      setActiveTab]      = useState('expenses')
  const [showAddExpense, setShowAddExpense] = useState(false)
  const [showAddMember,  setShowAddMember]  = useState(false)
  const [error,          setError]          = useState('')

  const reload = () => {
    if (!clerkId) return
    try {
      const g = db.getGroup(clerkId, groupId)
      if (!g) return setError('Group not found')
      setGroup(g)
      setExpenses(db.getExpenses(clerkId, groupId))
      setSettlements(db.getSettlements(clerkId, groupId))
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => { reload() }, [clerkId, groupId])

  const handleExpenseAdded = () => { reload(); setShowAddExpense(false) }
  const handleExpenseDeleted = (id) => {
    db.deleteExpense(clerkId, id)
    reload()
  }
  const handleMemberAdded = (updated) => { setGroup(updated); setShowAddMember(false); reload() }

  if (error || !group) return (
    <div className="page">
      <nav className="navbar"><div className="container">
        <Link className="navbar-brand" to="/"><span className="navbar-logo">💸</span><span className="navbar-title">SplitEase</span></Link>
      </div></nav>
      <div className="container" style={{ paddingTop: 40 }}>
        <div className="error-msg">{error || 'Loading...'}</div>
        <Link to="/" className="btn btn-secondary" style={{ marginTop: 16 }}>← Back</Link>
      </div>
    </div>
  )

  const totalSpent = expenses.reduce((s, e) => s + e.amount, 0)

  return (
    <div className="page page-enter">
      <nav className="navbar">
        <div className="container">
          <Link className="navbar-brand" to="/">
            <span className="navbar-logo">💸</span>
            <span><div className="navbar-title">SplitEase</div><div className="navbar-subtitle">Expense Splitter</div></span>
          </Link>
          <Link to="/" className="back-btn">← All Groups</Link>
        </div>
      </nav>

      <div className="hero" style={{ padding: '40px 0 32px' }}>
        <div className="container">
          <div className="hero-eyebrow">📁 Group</div>
          <h2 style={{ color: 'var(--paper)', marginBottom: 12, fontSize: '2.2rem' }}>{group.name}</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
            {group.members.map(m => (
              <span key={m} style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: '#ddd', borderRadius: '999px', padding: '3px 12px', fontSize: '0.82rem' }}>{m}</span>
            ))}
            <button onClick={() => setShowAddMember(s => !s)} style={{ background: 'rgba(232,83,58,0.2)', border: '1px solid rgba(232,83,58,0.4)', color: '#ff8a75', borderRadius: '999px', padding: '3px 12px', fontSize: '0.82rem', cursor: 'pointer' }}>
              {showAddMember ? '✕' : '＋ Add member'}
            </button>
          </div>
          {showAddMember && (
            <div style={{ maxWidth: 360, background: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: 16 }}>
              <AddMemberForm clerkId={clerkId} groupId={groupId} onMemberAdded={handleMemberAdded} />
            </div>
          )}
          <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
            {[['₹' + totalSpent.toFixed(2), 'Total Spent'], [expenses.length, 'Expenses'], [settlements?.transactions?.length ?? 0, 'Settlements']].map(([val, label]) => (
              <div key={label}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', color: 'var(--paper)' }}>{val}</div>
                <div style={{ fontSize: '0.78rem', color: '#aaa', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container">
        <div className="dashboard-grid">
          <aside className="sidebar">
            <div className="card">
              <div className="card-header">
                <span className="card-title">➕ Add Expense</span>
                <button className="btn btn-ghost btn-sm" onClick={() => setShowAddExpense(s => !s)}>
                  {showAddExpense ? 'Cancel' : 'Expand'}
                </button>
              </div>
              {group.members.length < 2 ? (
                <p style={{ fontSize: '0.88rem', color: 'var(--ink-light)' }}>Add at least 2 members first.</p>
              ) : showAddExpense ? (
                <AddExpenseForm clerkId={clerkId} groupId={groupId} members={group.members} onExpenseAdded={handleExpenseAdded} />
              ) : (
                <button className="btn btn-primary btn-full" onClick={() => setShowAddExpense(true)}>✦ Add New Expense</button>
              )}
            </div>
            <div className="card">
              <div className="card-header"><span className="card-title">⚖️ Balances & Settle Up</span></div>
              <BalanceSummary settlements={settlements} />
            </div>
          </aside>

          <main className="main-col">
            <div className="card">
              <div className="card-header">
                <span className="card-title">🧾 Expenses</span>
                <span className="tag tag-neutral">{expenses.length} total</span>
              </div>
              {expenses.length > 0 && (
                <div className="tabs" style={{ marginBottom: 16 }}>
                  <button className={`tab ${activeTab === 'expenses' ? 'active' : ''}`} onClick={() => setActiveTab('expenses')}>All Expenses</button>
                  <button className={`tab ${activeTab === 'byperson' ? 'active' : ''}`} onClick={() => setActiveTab('byperson')}>By Person</button>
                </div>
              )}
              {activeTab === 'expenses' && <ExpenseList expenses={expenses} onDeleted={handleExpenseDeleted} />}
              {activeTab === 'byperson'  && <ByPersonView expenses={expenses} members={group.members} />}
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}

function ByPersonView({ expenses, members }) {
  if (expenses.length === 0) return <div className="empty-state"><div className="empty-icon">🧾</div><p>No expenses yet.</p></div>
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {members.map(member => {
        const mine = expenses.filter(e => e.paidBy.some(p => p.person === member))
        if (mine.length === 0) return null
        const total = mine.reduce((s, e) => s + (e.paidBy.find(p => p.person === member)?.amount || 0), 0)
        return (
          <div key={member}>
            <div className="section-label">{member}<span className="tag tag-neutral" style={{ marginLeft: 8 }}>₹{total.toFixed(2)} paid</span></div>
            <div className="expense-list">
              {mine.map(exp => (
                <div key={exp._id} className="expense-item">
                  <div><div className="expense-desc">{exp.description}</div><div className="expense-meta"><span>÷ {exp.splitBetween.length} people</span></div></div>
                  <div className="expense-amount">₹{exp.amount.toFixed(2)}</div>
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
