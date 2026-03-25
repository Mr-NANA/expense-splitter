// ============================================================
// db.js — Full local storage database. No backend needed.
// All data is stored per Clerk user ID so each login
// sees only their own groups and expenses.
// ============================================================

function getKey(clerkId, collection) {
  return `splitease_${clerkId}_${collection}`
}

function readAll(clerkId, collection) {
  try {
    const raw = localStorage.getItem(getKey(clerkId, collection))
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function writeAll(clerkId, collection, data) {
  localStorage.setItem(getKey(clerkId, collection), JSON.stringify(data))
}

function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}

// ─────────────────────────────────────────
// GROUPS
// ─────────────────────────────────────────

export function getGroups(clerkId) {
  return readAll(clerkId, 'groups').sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  )
}

export function getGroup(clerkId, groupId) {
  const groups = readAll(clerkId, 'groups')
  return groups.find(g => g._id === groupId) || null
}

export function createGroup(clerkId, { name, members }) {
  const groups = readAll(clerkId, 'groups')
  const group = {
    _id: newId(),
    name: name.trim(),
    members: members.map(m => m.trim()).filter(Boolean),
    clerkId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  writeAll(clerkId, 'groups', [...groups, group])
  return group
}

export function addMemberToGroup(clerkId, groupId, memberName) {
  const groups = readAll(clerkId, 'groups')
  const idx = groups.findIndex(g => g._id === groupId)
  if (idx === -1) throw new Error('Group not found')
  const name = memberName.trim()
  if (groups[idx].members.includes(name)) throw new Error('Member already exists')
  groups[idx].members.push(name)
  groups[idx].updatedAt = new Date().toISOString()
  writeAll(clerkId, 'groups', groups)
  return groups[idx]
}

export function deleteGroup(clerkId, groupId) {
  const groups = readAll(clerkId, 'groups').filter(g => g._id !== groupId)
  writeAll(clerkId, 'groups', groups)
  // also delete all expenses for this group
  const expenses = readAll(clerkId, 'expenses').filter(e => e.groupId !== groupId)
  writeAll(clerkId, 'expenses', expenses)
}

// ─────────────────────────────────────────
// EXPENSES
// ─────────────────────────────────────────

export function getExpenses(clerkId, groupId) {
  return readAll(clerkId, 'expenses')
    .filter(e => e.groupId === groupId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

export function createExpense(clerkId, { groupId, description, amount, paidBy, splitBetween }) {
  const expenses = readAll(clerkId, 'expenses')
  const expense = {
    _id: newId(),
    groupId,
    description: description?.trim() || 'Expense',
    amount: parseFloat(amount),
    paidBy,          // array of { person, amount }
    splitBetween,    // array of strings
    createdAt: new Date().toISOString(),
  }
  writeAll(clerkId, 'expenses', [...expenses, expense])
  return expense
}

export function deleteExpense(clerkId, expenseId) {
  const expenses = readAll(clerkId, 'expenses').filter(e => e._id !== expenseId)
  writeAll(clerkId, 'expenses', expenses)
}

// ─────────────────────────────────────────
// SETTLEMENTS
// ─────────────────────────────────────────

function calcSettlements(expenses, members) {
  const net = {}
  members.forEach(m => (net[m] = 0))

  for (const expense of expenses) {
    const share = expense.amount / expense.splitBetween.length
    for (const payer of expense.paidBy) {
      net[payer.person] = (net[payer.person] || 0) + payer.amount
    }
    for (const person of expense.splitBetween) {
      net[person] = (net[person] || 0) - share
    }
  }

  const EPSILON = 0.001
  let balances = Object.entries(net)
    .map(([name, amount]) => ({ name, amount: Math.round(amount * 100) / 100 }))
    .filter(b => Math.abs(b.amount) > EPSILON)

  const transactions = []
  while (balances.length > 1) {
    balances.sort((a, b) => a.amount - b.amount)
    const debtor   = balances[0]
    const creditor = balances[balances.length - 1]
    const amt      = Math.min(Math.abs(debtor.amount), creditor.amount)
    const rounded  = Math.round(amt * 100) / 100
    if (rounded > EPSILON) transactions.push({ from: debtor.name, to: creditor.name, amount: rounded })
    debtor.amount   += amt
    creditor.amount -= amt
    balances = balances.filter(b => Math.abs(b.amount) > EPSILON)
  }
  return transactions
}

export function getSettlements(clerkId, groupId) {
  const group    = getGroup(clerkId, groupId)
  if (!group) throw new Error('Group not found')
  const expenses = getExpenses(clerkId, groupId)

  const balanceSummary = {}
  group.members.forEach(m => (balanceSummary[m] = 0))

  for (const expense of expenses) {
    const share = expense.amount / expense.splitBetween.length
    for (const payer of expense.paidBy) {
      balanceSummary[payer.person] = (balanceSummary[payer.person] || 0) + payer.amount
    }
    for (const person of expense.splitBetween) {
      balanceSummary[person] = (balanceSummary[person] || 0) - share
    }
  }

  const balances = Object.entries(balanceSummary).map(([name, amount]) => ({
    name,
    amount: Math.round(amount * 100) / 100,
  }))

  return {
    groupId:       group._id,
    groupName:     group.name,
    members:       group.members,
    balances,
    transactions:  calcSettlements(expenses, group.members),
    totalExpenses: expenses.reduce((s, e) => s + e.amount, 0),
    expenseCount:  expenses.length,
  }
}
