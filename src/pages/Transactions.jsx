
import { useEffect, useState } from 'react'
import { getCategories } from '../services/categoryService'
import {
  createTransaction,
  deleteTransaction,
  getTransactions,
} from '../services/transactionService'

const PAGE_SIZE = 8

function Transactions() {
  const [type, setType] = useState('expense')
  const [amount, setAmount] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [date, setDate] = useState(
    new Date().toLocaleDateString('en-CA', {
      timeZone: 'Asia/Kolkata',
    })
  )
  const [note, setNote] = useState('')

  const [categories, setCategories] = useState([])
  const [transactions, setTransactions] = useState([])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [drawerOpen, setDrawerOpen] = useState(false)

  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterCategory, setFilterCategory] = useState('all')
  const [filterDate, setFilterDate] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)

  const currentMonth = new Date().toLocaleDateString('en-CA', {
    timeZone: 'Asia/Kolkata',
  }).slice(0, 7)

  useEffect(() => {
    let isMounted = true

    async function loadInitialData() {
      try {
        const [categoryData, transactionData] = await Promise.all([
          getCategories(),
          getTransactions(),
        ])

        if (!isMounted) return

        setCategories(categoryData)
        setTransactions(transactionData)

        const firstExpense = categoryData.find(
          (category) => category.type === 'expense'
        )

        setCategoryId(firstExpense?.id || '')
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Unable to load transactions.')
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadInitialData()

    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    if (!drawerOpen) return

    function handleEscape(event) {
      if (event.key === 'Escape') {
        setDrawerOpen(false)
      }
    }

    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('keydown', handleEscape)
    }
  }, [drawerOpen])

  async function refreshTransactions() {
    const data = await getTransactions()
    setTransactions(data)
  }

  const filteredCategories = categories.filter(
    (category) => category.type === type
  )

  function handleTypeChange(event) {
    const newType = event.target.value
    setType(newType)

    const firstCategory = categories.find(
      (category) => category.type === newType
    )

    setCategoryId(firstCategory?.id || '')
  }

  function openDrawer() {
    setError('')
    setSuccess('')
    setDrawerOpen(true)
  }

  function closeDrawer() {
    if (!saving) {
      setDrawerOpen(false)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setSaving(true)

    try {
      await createTransaction(type, amount, categoryId, date, note)

      setAmount('')
      setNote('')
      setSuccess('Transaction added successfully.')
      setDrawerOpen(false)

      await refreshTransactions()
    } catch (err) {
      setError(err.message || 'Unable to save transaction.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(transaction) {
    const categoryName =
      transaction.categories?.name || 'Uncategorized'

    const formattedAmount = formatCurrency(
      Number(transaction.amount)
    )

    const confirmed = window.confirm(
      `Are you sure you want to permanently delete this ${transaction.type} transaction?\n\nCategory: ${categoryName}\nAmount: ${formattedAmount}\n\nThis action cannot be undone.`
    )

    if (!confirmed) return

    setDeletingId(transaction.id)
    setError('')
    setSuccess('')

    try {
      await deleteTransaction(transaction.id)
      await refreshTransactions()

      setCurrentPage(1)
      setSuccess('Transaction deleted successfully.')
    } catch (err) {
      setError(err.message || 'Unable to delete transaction.')
    } finally {
      setDeletingId(null)
    }
  }

  const monthlyTransactions = transactions.filter((transaction) =>
    transaction.transaction_date?.startsWith(currentMonth)
  )

  const totalIncome = monthlyTransactions
    .filter((transaction) => transaction.type === 'income')
    .reduce((total, transaction) => total + Number(transaction.amount), 0)

  const totalExpenses = monthlyTransactions
    .filter((transaction) => transaction.type === 'expense')
    .reduce((total, transaction) => total + Number(transaction.amount), 0)

  const netBalance = totalIncome - totalExpenses

  const today = new Date().toLocaleDateString('en-CA', {
    timeZone: 'Asia/Kolkata',
  })

  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - 30)

  const cutoffDate = cutoff.toLocaleDateString('en-CA', {
    timeZone: 'Asia/Kolkata',
  })

  const visibleTransactions = transactions.filter((transaction) => {
    const category = transaction.categories
    const categoryName = category?.name || ''
    const noteText = transaction.note || ''

    const matchesSearch =
      categoryName.toLowerCase().includes(search.toLowerCase()) ||
      noteText.toLowerCase().includes(search.toLowerCase())

    const matchesType =
      filterType === 'all' || transaction.type === filterType

    const matchesCategory =
      filterCategory === 'all' ||
      transaction.category_id === filterCategory

    let matchesDate = true

    if (filterDate === 'month') {
      matchesDate = transaction.transaction_date?.startsWith(currentMonth)
    } else if (filterDate === '30days') {
      matchesDate =
        transaction.transaction_date >= cutoffDate &&
        transaction.transaction_date <= today
    }

    return (
      matchesSearch &&
      matchesType &&
      matchesCategory &&
      matchesDate
    )
  })

  const totalPages = Math.max(
    1,
    Math.ceil(visibleTransactions.length / PAGE_SIZE)
  )

  const pageTransactions = visibleTransactions.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  )

  function clearFilters() {
    setSearch('')
    setFilterType('all')
    setFilterCategory('all')
    setFilterDate('all')
    setCurrentPage(1)
  }

  function formatCurrency(value) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(value)
  }

  function formatDate(value) {
    if (!value) return '—'

    return new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  function getCategoryIcon(category) {
    return category?.icon || '●'
  }

  return (
    <div className="transactions-page">
      <div className="transactions-heading">
        <div>
          <span className="transactions-eyebrow">
            YOUR FINANCIAL ACTIVITY
          </span>
          <h2>Transactions</h2>
          <p>Keep track of where your money comes and goes.</p>
        </div>

        <button
          type="button"
          className="add-transaction-button"
          onClick={openDrawer}
        >
          <span>+</span> Add transaction
        </button>
      </div>

      {success && (
        <p className="transaction-success-message" role="status">
          {success}
        </p>
      )}

      {error && !drawerOpen && (
        <p className="transaction-error-message" role="alert">
          {error}
        </p>
      )}

      <section className="transaction-summary-grid">
        <article className="transaction-summary-card income-summary">
          <div className="summary-card-top">
            <span className="summary-icon">↗</span>
            <span className="summary-label">TOTAL INCOME</span>
          </div>
          <h3>{formatCurrency(totalIncome)}</h3>
          <p>This month's income</p>
        </article>

        <article className="transaction-summary-card expense-summary">
          <div className="summary-card-top">
            <span className="summary-icon">↘</span>
            <span className="summary-label">TOTAL EXPENSES</span>
          </div>
          <h3>{formatCurrency(totalExpenses)}</h3>
          <p>This month's spending</p>
        </article>

        <article className="transaction-summary-card balance-summary">
          <div className="summary-card-top">
            <span className="summary-icon">◈</span>
            <span className="summary-label">NET BALANCE</span>
          </div>
          <h3>{formatCurrency(netBalance)}</h3>
          <p>Income minus expenses</p>
        </article>
      </section>

      <section className="transaction-history-section">
        <div className="transaction-history-heading">
          <div>
            <span className="transactions-eyebrow">YOUR RECORDS</span>
            <h3>Transaction history</h3>
            <p>Review and find your previous transactions.</p>
          </div>

          <span className="transaction-count">
            {visibleTransactions.length} records
          </span>
        </div>

        <div className="transaction-toolbar">
          <div className="transaction-search">
            <span>⌕</span>
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setCurrentPage(1)
              }}
              placeholder="Search transactions..."
              aria-label="Search transactions"
            />
          </div>

          <select
            value={filterType}
            onChange={(event) => {
              setFilterType(event.target.value)
              setCurrentPage(1)
            }}
            aria-label="Filter by transaction type"
          >
            <option value="all">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expenses</option>
          </select>

          <select
            value={filterCategory}
            onChange={(event) => {
              setFilterCategory(event.target.value)
              setCurrentPage(1)
            }}
            aria-label="Filter by category"
          >
            <option value="all">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <select
            value={filterDate}
            onChange={(event) => {
              setFilterDate(event.target.value)
              setCurrentPage(1)
            }}
            aria-label="Filter by date"
          >
            <option value="all">All dates</option>
            <option value="month">This month</option>
            <option value="30days">Last 30 days</option>
          </select>

          <button
            type="button"
            className="clear-transaction-filters"
            onClick={clearFilters}
          >
            Clear filters
          </button>
        </div>

        {loading ? (
          <div className="transaction-empty-state">
            <span className="transaction-empty-icon">◷</span>
            <h4>Loading transactions</h4>
            <p>Your financial records are being loaded.</p>
          </div>
        ) : visibleTransactions.length === 0 ? (
          <div className="transaction-empty-state">
            <span className="transaction-empty-icon">↗</span>
            <h4>No transactions found</h4>
            <p>
              Add your first transaction or change your search filters.
            </p>
            <button type="button" onClick={openDrawer}>
              + Add your first transaction
            </button>
          </div>
        ) : (
          <>
            <div className="transaction-table-wrapper">
              <table className="transaction-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Category</th>
                    <th>Description</th>
                    <th>Type</th>
                    <th className="amount-column">Amount</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {pageTransactions.map((transaction) => {
                    const category = transaction.categories
                    const isIncome = transaction.type === 'income'

                    return (
                      <tr key={transaction.id}>
                        <td className="transaction-date-cell">
                          {formatDate(transaction.transaction_date)}
                        </td>

                        <td>
                          <div className="transaction-category-cell">
                            <span
                              className="transaction-category-icon"
                              style={{
                                backgroundColor: category?.color
                                  ? `${category.color}20`
                                  : '#edf1eb',
                                color: category?.color || '#45624d',
                              }}
                            >
                              {getCategoryIcon(category)}
                            </span>
                            <span>{category?.name || 'Uncategorized'}</span>
                          </div>
                        </td>

                        <td className="transaction-note-cell">
                          {transaction.note || 'No description'}
                        </td>

                        <td>
                          <span
                            className={`transaction-type-badge ${
                              isIncome ? 'income-badge' : 'expense-badge'
                            }`}
                          >
                            {isIncome ? 'Income' : 'Expense'}
                          </span>
                        </td>

                        <td
                          className={`transaction-amount-cell ${
                            isIncome ? 'income-amount' : 'expense-amount'
                          }`}
                        >
                          {isIncome ? '+' : '-'}
                          {formatCurrency(Number(transaction.amount))}
                        </td>

                        <td className="transaction-actions-cell">
                          <button
                            type="button"
                            className="transaction-delete-button"
                            onClick={() => handleDelete(transaction)}
                            disabled={deletingId === transaction.id}
                            aria-label={`Delete ${category?.name || 'transaction'} transaction`}
                          >
                            {deletingId === transaction.id
                              ? 'Deleting...'
                              : 'Delete'}
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <div className="transaction-mobile-list">
              {pageTransactions.map((transaction) => {
                const category = transaction.categories
                const isIncome = transaction.type === 'income'

                return (
                  <article
                    className="transaction-mobile-card"
                    key={transaction.id}
                  >
                    <div className="transaction-mobile-card-top">
                      <div className="transaction-category-cell">
                        <span
                          className="transaction-category-icon"
                          style={{
                            backgroundColor: category?.color
                              ? `${category.color}20`
                              : '#edf1eb',
                            color: category?.color || '#45624d',
                          }}
                        >
                          {getCategoryIcon(category)}
                        </span>

                        <div>
                          <strong>{category?.name || 'Uncategorized'}</strong>
                          <span>{formatDate(transaction.transaction_date)}</span>
                        </div>
                      </div>

                      <strong
                        className={
                          isIncome ? 'income-amount' : 'expense-amount'
                        }
                      >
                        {isIncome ? '+' : '-'}
                        {formatCurrency(Number(transaction.amount))}
                      </strong>
                    </div>

                    <div className="transaction-mobile-card-bottom">
                      <span>{transaction.note || 'No description'}</span>
                      <span
                        className={`transaction-type-badge ${
                          isIncome ? 'income-badge' : 'expense-badge'
                        }`}
                      >
                        {isIncome ? 'Income' : 'Expense'}
                      </span>
                    </div>

                    <div className="transaction-mobile-actions">
                      <button
                        type="button"
                        className="transaction-delete-button"
                        onClick={() => handleDelete(transaction)}
                        disabled={deletingId === transaction.id}
                      >
                        {deletingId === transaction.id
                          ? 'Deleting...'
                          : 'Delete transaction'}
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>

            <div className="transaction-pagination">
              <span>
                Showing {(currentPage - 1) * PAGE_SIZE + 1}–
                {Math.min(
                  currentPage * PAGE_SIZE,
                  visibleTransactions.length
                )} of {visibleTransactions.length} transactions
              </span>

              <div className="transaction-pagination-controls">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((page) => page - 1)}
                >
                  ‹
                </button>

                <span>
                  {currentPage} / {totalPages}
                </span>

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((page) => page + 1)}
                >
                  ›
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {drawerOpen && (
        <div
          className="transaction-drawer-overlay"
          onClick={closeDrawer}
        >
          <section
            className="transaction-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="transaction-drawer-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="transaction-drawer-header">
              <div>
                <span className="transactions-eyebrow">
                  YOUR FINANCIAL ACTIVITY
                </span>
                <h3 id="transaction-drawer-title">
                  Add a transaction
                </h3>
                <p>Enter the details of your transaction below.</p>
              </div>

              <button
                type="button"
                className="transaction-drawer-close"
                onClick={closeDrawer}
                disabled={saving}
                aria-label="Close transaction form"
              >
                ×
              </button>
            </div>

            <div className="transaction-form-card">
              {error && <p role="alert">{error}</p>}

              <form onSubmit={handleSubmit}>
                <label>
                  Transaction type
                  <select value={type} onChange={handleTypeChange}>
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </label>

                <label>
                  Amount (₹)
                  <input
                    type="number"
                    min="0.01"
                    max="9999999999.99"
                    step="0.01"
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                    placeholder="Enter amount"
                    required
                  />
                </label>

                <label>
                  Category
                  <select
                    value={categoryId}
                    onChange={(event) => setCategoryId(event.target.value)}
                    required
                    disabled={loading || filteredCategories.length === 0}
                  >
                    {filteredCategories.length === 0 ? (
                      <option value="">No categories available</option>
                    ) : (
                      filteredCategories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.icon} {category.name}
                        </option>
                      ))
                    )}
                  </select>
                </label>

                <label>
                  Transaction date
                  <input
                    type="date"
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                    required
                  />
                </label>

                <label>
                  Note (optional)
                  <textarea
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    maxLength={500}
                    placeholder="What was this transaction for?"
                    rows={4}
                  />
                </label>

                <button
                  type="submit"
                  disabled={
                    saving || loading || filteredCategories.length === 0
                  }
                >
                  {saving ? 'Saving...' : '+ Add transaction'}
                </button>
              </form>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export default Transactions
