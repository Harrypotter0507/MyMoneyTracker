
import { useEffect, useMemo, useState } from 'react'
import MonthlyOverview from '../components/dashboard/MonthlyOverview'
import { getTransactions } from '../services/transactionService'

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

function formatCurrency(amount) {
  return currencyFormatter.format(amount)
}

function Dashboard() {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadDashboard() {
      try {
        setError('')
        const data = await getTransactions()
        setTransactions(data || [])
      } catch (err) {
        setError(err.message || 'Unable to load dashboard data.')
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [])

  const summary = useMemo(() => {
    const income = transactions.reduce((total, transaction) => {
      return transaction.type === 'income'
        ? total + Number(transaction.amount)
        : total
    }, 0)

    const expenses = transactions.reduce((total, transaction) => {
      return transaction.type === 'expense'
        ? total + Number(transaction.amount)
        : total
    }, 0)

    return {
      income,
      expenses,
      balance: income - expenses,
    }
  }, [transactions])

  return (
    <div className="dashboard-page">

      <section className="dashboard-welcome">
        <div>
          <p className="dashboard-eyebrow">YOUR FINANCIAL SPACE</p>
          <h2>Good to see you.</h2>
          <p>
            A clear view of your money, all in one place.
          </p>
        </div>

        <div className="dashboard-date">
          <span>PERSONAL OVERVIEW</span>
          <p>
            {new Date().toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </p>
        </div>
      </section>

      <section className="dashboard-summary">
        <div className="dashboard-section-heading">
          <div>
            <p className="dashboard-eyebrow">AT A GLANCE</p>
            <h3>Your money overview</h3>
          </div>
          <span>INR · ₹</span>
        </div>

        <div className="summary-grid">

          <div className="summary-card balance-card">
            <div className="summary-card-top">
              <p>Total Balance</p>
              <span className="summary-card-symbol">B</span>
            </div>
            <h2>
              {loading ? 'Loading...' : error ? 'Unavailable' : formatCurrency(summary.balance)}
            </h2>
            <p className="summary-card-note">
              Your available balance
            </p>
          </div>

          <div className="summary-card income-summary-card">
            <div className="summary-card-top">
              <p>Total Income</p>
              <span className="summary-card-symbol">I</span>
            </div>
            <h2>
              {loading ? 'Loading...' : error ? 'Unavailable' : formatCurrency(summary.income)}
            </h2>
            <p className="summary-card-note">
              Money received
            </p>
          </div>

          <div className="summary-card expense-summary-card">
            <div className="summary-card-top">
              <p>Total Expenses</p>
              <span className="summary-card-symbol">E</span>
            </div>
            <h2>
              {loading ? 'Loading...' : error ? 'Unavailable' : formatCurrency(summary.expenses)}
            </h2>
            <p className="summary-card-note">
              Money spent
            </p>
          </div>

        </div>

        {error && (
          <p className="dashboard-error">
            {error}
          </p>
        )}
      </section>

      <section className="dashboard-chart-section">
        <MonthlyOverview transactions={transactions} />
      </section>

      <section className="dashboard-bottom-note">
        <div>
          <p className="dashboard-eyebrow">A SMALL REMINDER</p>
          <h3>Make every rupee count.</h3>
          <p>
            Keep track of your spending and build better
            financial habits, one day at a time.
          </p>
        </div>
        <span className="dashboard-note-decoration">01</span>
      </section>

    </div>
  )
}

export default Dashboard
