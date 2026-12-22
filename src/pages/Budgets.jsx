
import { useEffect, useState } from 'react'
import { getBudgets, createBudget, updateBudget, deleteBudget } from '../services/budgetService'
import { getTransactions } from '../services/transactionService'

function Budgets() {
  const [budgets, setBudgets] = useState([])
  const [transactions, setTransactions] = useState([])

  const [selectedMonth, setSelectedMonth] = useState(() =>
    new Date().toLocaleDateString('en-CA', {
      timeZone: 'Asia/Kolkata',
    }).slice(0, 7)
  )

  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadData() {
      try {
        const [budgetData, transactionData] = await Promise.all([
          getBudgets(),
          getTransactions(),
        ])

        if (!isMounted) return

        setBudgets(budgetData)
        setTransactions(transactionData)

        const currentMonth = new Date().toLocaleDateString('en-CA', {
          timeZone: 'Asia/Kolkata',
        }).slice(0, 7)

        const existingBudget = budgetData.find(
          (budget) => budget.month === `${currentMonth}-01`
        )

        setAmount(existingBudget ? String(existingBudget.amount) : '')
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Unable to load budget data.')
        }
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    loadData()

    return () => {
      isMounted = false
    }
  }, [])

  const budget = budgets.find(
    (item) => item.month === `${selectedMonth}-01`
  )

  const monthlyTransactions = transactions.filter(
    (transaction) =>
      transaction.transaction_date?.startsWith(selectedMonth)
  )

  const totalIncome = monthlyTransactions
    .filter((transaction) => transaction.type === 'income')
    .reduce((total, transaction) => total + Number(transaction.amount), 0)

  const totalExpenses = monthlyTransactions
    .filter((transaction) => transaction.type === 'expense')
    .reduce((total, transaction) => total + Number(transaction.amount), 0)

  const budgetAmount = Number(budget?.amount || 0)
  const remaining = budgetAmount - totalExpenses

  const progress = budgetAmount > 0
    ? Math.min((totalExpenses / budgetAmount) * 100, 100)
    : 0

  function formatCurrency(value) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(value)
  }

  function formatMonth(value) {
    if (!value) return ''

    return new Date(`${value}-01T00:00:00`).toLocaleDateString('en-IN', {
      month: 'long',
      year: 'numeric',
    })
  }

  function handleMonthChange(event) {
    const newMonth = event.target.value
    setSelectedMonth(newMonth)

    const existingBudget = budgets.find(
      (item) => item.month === `${newMonth}-01`
    )

    setAmount(existingBudget ? String(existingBudget.amount) : '')
    setError('')
    setSuccess('')
  }

  async function refreshData() {
    const [budgetData, transactionData] = await Promise.all([
      getBudgets(),
      getTransactions(),
    ])

    setBudgets(budgetData)
    setTransactions(transactionData)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setSaving(true)

    try {
      const month = `${selectedMonth}-01`

      if (budget) {
        await updateBudget(budget.id, month, amount)
        setSuccess('Monthly budget updated successfully.')
      } else {
        await createBudget(month, amount)
        setSuccess('Monthly budget created successfully.')
      }

      await refreshData()
    } catch (err) {
      setError(err.message || 'Unable to save budget.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!budget) return

    const confirmed = window.confirm(
      `Delete the budget for ${formatMonth(selectedMonth)}? This cannot be undone.`
    )

    if (!confirmed) return

    setDeleting(true)
    setError('')
    setSuccess('')

    try {
      await deleteBudget(budget.id)
      setAmount('')
      await refreshData()
      setSuccess('Monthly budget deleted successfully.')
    } catch (err) {
      setError(err.message || 'Unable to delete budget.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="budgets-page">
      <div className="budgets-heading">
        <div>
          <span className="budgets-eyebrow">PLAN YOUR FINANCES</span>
          <h2>Budgets</h2>
          <p>Set your monthly spending limit and stay in control.</p>
        </div>

        <div className="budget-month-picker">
          <label htmlFor="budget-month">Select month</label>
          <input
            id="budget-month"
            type="month"
            value={selectedMonth}
            onChange={handleMonthChange}
          />
        </div>
      </div>

      {error && (
        <p className="budget-message budget-error" role="alert">
          {error}
        </p>
      )}

      {success && (
        <p className="budget-message budget-success" role="status">
          {success}
        </p>
      )}

      {loading ? (
        <div className="budget-empty-state">
          Loading your budget information...
        </div>
      ) : (
        <>
          <section className="budget-summary-grid">
            <article className="budget-summary-card">
              <span className="budget-summary-label">MONTHLY BUDGET</span>
              <h3>{formatCurrency(budgetAmount)}</h3>
              <p>Your planned spending limit</p>
            </article>

            <article className="budget-summary-card">
              <span className="budget-summary-label">TOTAL SPENT</span>
              <h3>{formatCurrency(totalExpenses)}</h3>
              <p>Expenses recorded this month</p>
            </article>

            <article className="budget-summary-card">
              <span className="budget-summary-label">REMAINING BUDGET</span>
              <h3 className={remaining < 0 ? 'budget-over-limit' : ''}>
                {formatCurrency(remaining)}
              </h3>
              <p>
                {remaining < 0
                  ? 'You have exceeded your budget'
                  : 'Available spending amount'}
              </p>
            </article>
          </section>

          <section className="budget-main-grid">
            <article className="budget-card budget-progress-card">
              <div className="budget-section-heading">
                <div>
                  <span className="budgets-eyebrow">MONTHLY OVERVIEW</span>
                  <h3>{formatMonth(selectedMonth)}</h3>
                </div>

                <span className="budget-progress-percentage">
                  {budgetAmount > 0
                    ? `${((totalExpenses / budgetAmount) * 100).toFixed(1)}%`
                    : '0%'}
                </span>
              </div>

              <div className="budget-progress-track">
                <div
                  className={`budget-progress-fill ${
                    totalExpenses > budgetAmount && budgetAmount > 0
                      ? 'budget-progress-danger'
                      : ''
                  }`}
                  style={{ width: `${progress}%` }}
                />
              </div>

              {!budget ? (
                <p className="budget-helper-text">
                  Create a monthly budget to start tracking your spending.
                </p>
              ) : (
                <div className="budget-progress-details">
                  <span>{formatCurrency(totalExpenses)} spent</span>
                  <span>{formatCurrency(budgetAmount)} limit</span>
                </div>
              )}

              {budget && totalExpenses > budgetAmount && (
                <p className="budget-warning">
                  You have exceeded your monthly budget by{' '}
                  {formatCurrency(totalExpenses - budgetAmount)}.
                </p>
              )}

              {budget &&
                totalExpenses >= budgetAmount * 0.8 &&
                totalExpenses <= budgetAmount && (
                  <p className="budget-warning">
                    You have used at least 80% of your monthly budget.
                  </p>
                )}
            </article>

            <article className="budget-card budget-income-card">
              <span className="budgets-eyebrow">MONTHLY INCOME</span>
              <h3>{formatCurrency(totalIncome)}</h3>
              <p>Income recorded for this month.</p>
            </article>
          </section>

          <section className="budget-card budget-form-section">
            <div className="budget-section-heading">
              <div>
                <span className="budgets-eyebrow">BUDGET SETTINGS</span>
                <h3>{budget ? 'Update monthly budget' : 'Create monthly budget'}</h3>
                <p>
                  Set one overall spending limit for {formatMonth(selectedMonth)}.
                </p>
              </div>
            </div>

            <form className="budget-form" onSubmit={handleSubmit}>
              <label htmlFor="budget-amount">
                Monthly budget amount (₹)
              </label>

              <div className="budget-form-controls">
                <input
                  id="budget-amount"
                  type="number"
                  min="0.01"
                  max="9999999999.99"
                  step="0.01"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  placeholder="Enter your monthly budget"
                  required
                />

                <button type="submit" disabled={saving || deleting}>
                  {saving
                    ? 'Saving...'
                    : budget
                      ? 'Update budget'
                      : 'Create budget'}
                </button>

                {budget && (
                  <button
                    type="button"
                    className="budget-delete-button"
                    onClick={handleDelete}
                    disabled={saving || deleting}
                  >
                    {deleting ? 'Deleting...' : 'Delete budget'}
                  </button>
                )}
              </div>
            </form>
          </section>

          <section className="budget-card budget-activity-section">
            <div className="budget-section-heading">
              <div>
                <span className="budgets-eyebrow">RECENT ACTIVITY</span>
                <h3>Monthly transactions</h3>
                <p>Transactions included in this month's budget calculation.</p>
              </div>

              <span className="budget-activity-count">
                {monthlyTransactions.length} records
              </span>
            </div>

            {monthlyTransactions.length === 0 ? (
              <div className="budget-empty-state">
                No transactions recorded for this month.
              </div>
            ) : (
              <div className="budget-activity-list">
                {monthlyTransactions.slice(0, 10).map((transaction) => (
                  <div
                    className="budget-activity-row"
                    key={transaction.id}
                  >
                    <div>
                      <strong>
                        {transaction.categories?.name || 'Uncategorized'}
                      </strong>
                      <span>
                        {transaction.transaction_date}
                        {transaction.note ? ` · ${transaction.note}` : ''}
                      </span>
                    </div>

                    <strong
                      className={
                        transaction.type === 'income'
                          ? 'budget-income-amount'
                          : 'budget-expense-amount'
                      }
                    >
                      {transaction.type === 'income' ? '+' : '-'}
                      {formatCurrency(Number(transaction.amount))}
                    </strong>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}

export default Budgets
