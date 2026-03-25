export default function ExpenseList({ expenses, onDeleted }) {
  if (expenses.length === 0) return (
    <div className="empty-state">
      <div className="empty-icon">🧾</div>
      <h3 style={{ marginBottom: 8 }}>No expenses yet</h3>
      <p>Add your first expense to get started.</p>
    </div>
  )
  return (
    <div className="expense-list">
      {expenses.map(exp => {
        const perPerson    = (exp.amount / exp.splitBetween.length).toFixed(2)
        const payerSummary = exp.paidBy.map(p => `${p.person} (₹${p.amount})`).join(', ')
        return (
          <div key={exp._id} className="expense-item fade-up">
            <div>
              <div className="expense-desc">{exp.description}</div>
              <div className="expense-meta">
                <span className="tag tag-neutral">💳 {payerSummary}</span>
                <span>÷ {exp.splitBetween.length} people</span>
                <span style={{ color: '#bbb' }}>{new Date(exp.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
              </div>
              <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {exp.splitBetween.map(m => <span key={m} className="member-chip">{m}</span>)}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="expense-amount">₹{exp.amount.toFixed(2)}</div>
              <div className="expense-per-person">₹{perPerson}/person</div>
              <button className="btn btn-ghost btn-sm" style={{ marginTop: 6 }} onClick={() => onDeleted(exp._id)}>🗑</button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
