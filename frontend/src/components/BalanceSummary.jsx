export default function BalanceSummary({ settlements }) {
  if (!settlements) {
    return <div className="loading"><div className="spinner" /> Loading balances…</div>
  }

  const { balances, transactions, totalExpenses, expenseCount } = settlements

  return (
    <div>
      {/* Summary stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 12,
        marginBottom: 24
      }}>
        <div style={{
          background: 'var(--paper-warm)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-sm)',
          padding: '14px 16px'
        }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--ink-light)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Spent</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--ink)' }}>
            ₹{(totalExpenses || 0).toFixed(2)}
          </div>
        </div>
        <div style={{
          background: 'var(--paper-warm)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-sm)',
          padding: '14px 16px'
        }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--ink-light)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Expenses</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--ink)' }}>
            {expenseCount || 0}
          </div>
        </div>
      </div>

      {/* Individual balances */}
      <div className="section-label" style={{ marginBottom: 12 }}>Individual Balances</div>
      {balances && balances.length > 0 ? (
        <div className="balance-list" style={{ marginBottom: 24 }}>
          {balances.map(b => {
            const cls = b.amount > 0.01 ? 'balance-positive' : b.amount < -0.01 ? 'balance-negative' : 'balance-zero'
            const label = b.amount > 0.01 ? 'gets back' : b.amount < -0.01 ? 'owes' : 'settled'
            const sign = b.amount > 0 ? '+' : ''
            return (
              <div key={b.name} className={`balance-item ${cls}`}>
                <div>
                  <div className="balance-name">{b.name}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--ink-light)' }}>{label}</div>
                </div>
                <div className="balance-amount">{sign}₹{Math.abs(b.amount).toFixed(2)}</div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="empty-state" style={{ padding: '20px 0' }}>
          <p>No balances to show yet.</p>
        </div>
      )}

      {/* Settle up transactions */}
      <div className="section-label" style={{ marginBottom: 12 }}>Settle Up</div>
      {transactions && transactions.length > 0 ? (
        <div className="settlement-list">
          {transactions.map((t, i) => (
            <div key={i} className="settlement-item">
              <span style={{ fontWeight: 600 }}>{t.from}</span>
              <span className="settlement-arrow">→</span>
              <span style={{ fontWeight: 600 }}>{t.to}</span>
              <span className="settlement-amount">₹{t.amount.toFixed(2)}</span>
            </div>
          ))}
          <p style={{
            fontSize: '0.78rem',
            color: 'var(--ink-light)',
            marginTop: 4,
            textAlign: 'center'
          }}>
            {transactions.length} transaction{transactions.length !== 1 ? 's' : ''} to settle all debts
          </p>
        </div>
      ) : (
        <div className="empty-state" style={{ padding: '16px 0' }}>
          <div className="empty-icon">🎉</div>
          <p>All settled up! No payments needed.</p>
        </div>
      )}
    </div>
  )
}
