
import { useEffect, useMemo, useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import { getTransactions } from '../services/transactionService'

const COLORS = [
  '#688D78',
  '#D5A66B',
  '#8297B0',
  '#B78B83',
  '#9B91B8',
  '#C4A66A',
  '#729D9A',
  '#A4A18A',
]

function getCurrentMonth() {
  return new Date().toLocaleDateString('en-CA', {
    timeZone: 'Asia/Kolkata',
  }).slice(0, 7)
}

function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value)
}

function formatMonth(month) {
  return new Date(`${month}-01T00:00:00`).toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  })
}

function Reports() {
  const [transactions, setTransactions] = useState([])
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadTransactions() {
      try {
        const data = await getTransactions()

        if (isMounted) {
          setTransactions(data || [])
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Unable to load financial reports.')
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadTransactions()

    return () => {
      isMounted = false
    }
  }, [])

  const monthlyTransactions = useMemo(() => {
    return transactions.filter(
      (transaction) =>
        transaction.transaction_date?.startsWith(selectedMonth)
    )
  }, [transactions, selectedMonth])

  const totalIncome = monthlyTransactions
    .filter((item) => item.type === 'income')
    .reduce((total, item) => total + Number(item.amount), 0)

  const totalExpenses = monthlyTransactions
    .filter((item) => item.type === 'expense')
    .reduce((total, item) => total + Number(item.amount), 0)

  const netSavings = totalIncome - totalExpenses

  const savingsRate = totalIncome > 0
    ? (netSavings / totalIncome) * 100
    : 0

  const expenseBreakdown = useMemo(() => {
    const categories = {}

    monthlyTransactions
      .filter((item) => item.type === 'expense')
      .forEach((item) => {
        const name = item.categories?.name || 'Uncategorized'

        if (!categories[name]) {
          categories[name] = {
            name,
            value: 0,
            color: item.categories?.color || null,
          }
        }

        categories[name].value += Number(item.amount)
      })

    return Object.values(categories)
      .sort((a, b) => b.value - a.value)
      .map((item, index) => ({
        ...item,
        color: item.color || COLORS[index % COLORS.length],
      }))
  }, [monthlyTransactions])

  const monthlyTrend = useMemo(() => {
    const months = []

    const [year, month] = selectedMonth.split('-').map(Number)

    for (let i = 5; i >= 0; i--) {
      const date = new Date(year, month - 1 - i, 1)
      const monthKey = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
      ].join('-')

      const monthTransactions = transactions.filter(
        (item) => item.transaction_date?.startsWith(monthKey)
      )

      const income = monthTransactions
        .filter((item) => item.type === 'income')
        .reduce((total, item) => total + Number(item.amount), 0)

      const expenses = monthTransactions
        .filter((item) => item.type === 'expense')
        .reduce((total, item) => total + Number(item.amount), 0)

      months.push({
        month: date.toLocaleDateString('en-IN', { month: 'short' }),
        income,
        expenses,
      })
    }

    return months
  }, [transactions, selectedMonth])

  const highestExpense = expenseBreakdown[0]

  const averageExpense = monthlyTrend.length
    ? monthlyTrend.reduce((total, item) => total + item.expenses, 0) / 6
    : 0

  const tooltipStyle = {
    border: '1px solid #e8e6df',
    borderRadius: '12px',
    background: '#fffefa',
    fontSize: '13px',
  }

  return (
    <div className="reports-page">
      <div className="reports-heading">
        <div>
          <span className="reports-eyebrow">YOUR FINANCIAL INSIGHTS</span>
          <h2>Reports</h2>
          <p>Understand your money. Make better financial decisions.</p>
        </div>

        <div className="reports-month-picker">
          <label htmlFor="report-month">Reporting month</label>
          <input
            id="report-month"
            type="month"
            value={selectedMonth}
            onChange={(event) => setSelectedMonth(event.target.value)}
          />
        </div>
      </div>

      {error && (
        <div className="reports-message" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="reports-empty-state">
          Preparing your financial reports...
        </div>
      ) : (
        <>
          <section className="reports-summary-grid">
            <article className="reports-summary-card">
              <div className="reports-card-top">
                <span className="reports-card-label">TOTAL INCOME</span>
                <span className="reports-card-icon income-icon">↗</span>
              </div>
              <h3>{formatCurrency(totalIncome)}</h3>
              <p>Money received this month</p>
            </article>

            <article className="reports-summary-card">
              <div className="reports-card-top">
                <span className="reports-card-label">TOTAL EXPENSES</span>
                <span className="reports-card-icon expense-icon">↘</span>
              </div>
              <h3>{formatCurrency(totalExpenses)}</h3>
              <p>Money spent this month</p>
            </article>

            <article className="reports-summary-card">
              <div className="reports-card-top">
                <span className="reports-card-label">NET SAVINGS</span>
                <span className="reports-card-icon savings-icon">◈</span>
              </div>
              <h3 className={netSavings < 0 ? 'reports-negative' : ''}>
                {formatCurrency(netSavings)}
              </h3>
              <p>Income minus expenses</p>
            </article>

            <article className="reports-summary-card">
              <div className="reports-card-top">
                <span className="reports-card-label">SAVINGS RATE</span>
                <span className="reports-card-icon rate-icon">%</span>
              </div>
              <h3 className={savingsRate < 0 ? 'reports-negative' : ''}>
                {savingsRate.toFixed(1)}%
              </h3>
              <p>Share of income retained</p>
            </article>
          </section>

          <section className="reports-chart-grid">
            <article className="reports-card reports-trend-card">
              <div className="reports-section-heading">
                <div>
                  <span className="reports-eyebrow">SIX-MONTH OVERVIEW</span>
                  <h3>Income vs expenses</h3>
                  <p>Your financial activity over the last six months.</p>
                </div>
              </div>

              <div className="reports-chart">
                {transactions.length === 0 ? (
                  <div className="reports-empty-state">
                    Add transactions to see your financial trends.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={monthlyTrend}
                      margin={{ top: 15, right: 10, left: 5, bottom: 5 }}
                      barGap={7}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#eeece5"
                      />
                      <XAxis
                        dataKey="month"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#85877f', fontSize: 12 }}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#85877f', fontSize: 11 }}
                        tickFormatter={(value) =>
                          value >= 1000
                            ? `₹${(value / 1000).toFixed(0)}k`
                            : `₹${value}`
                        }
                      />
                      <Tooltip
                        contentStyle={tooltipStyle}
                        formatter={(value) => formatCurrency(Number(value))}
                      />
                      <Legend
                        iconType="circle"
                        wrapperStyle={{ fontSize: '12px', paddingTop: '14px' }}
                      />
                      <Bar
                        dataKey="income"
                        name="Income"
                        fill="#688D78"
                        radius={[5, 5, 0, 0]}
                        maxBarSize={28}
                      />
                      <Bar
                        dataKey="expenses"
                        name="Expenses"
                        fill="#D5A66B"
                        radius={[5, 5, 0, 0]}
                        maxBarSize={28}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </article>

            <article className="reports-card reports-breakdown-card">
              <div className="reports-section-heading">
                <div>
                  <span className="reports-eyebrow">SPENDING ANALYSIS</span>
                  <h3>Expense breakdown</h3>
                  <p>Where your money went this month.</p>
                </div>
              </div>

              {expenseBreakdown.length === 0 ? (
                <div className="reports-empty-state">
                  No expenses recorded for {formatMonth(selectedMonth)}.
                </div>
              ) : (
                <>
                  <div className="reports-pie-chart">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={expenseBreakdown}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={65}
                          outerRadius={95}
                          paddingAngle={3}
                          stroke="none"
                        >
                          {expenseBreakdown.map((item) => (
                            <Cell key={item.name} fill={item.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={tooltipStyle}
                          formatter={(value) => formatCurrency(Number(value))}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="reports-category-list">
                    {expenseBreakdown.slice(0, 6).map((item) => {
                      const percentage = totalExpenses > 0
                        ? (item.value / totalExpenses) * 100
                        : 0

                      return (
                        <div className="reports-category-row" key={item.name}>
                          <div className="reports-category-info">
                            <span
                              className="reports-category-dot"
                              style={{ backgroundColor: item.color }}
                            />
                            <span>{item.name}</span>
                          </div>
                          <div className="reports-category-values">
                            <strong>{formatCurrency(item.value)}</strong>
                            <span>{percentage.toFixed(1)}%</span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </>
              )}
            </article>
          </section>

          <section className="reports-insights-grid">
            <article className="reports-card reports-insight-card">
              <span className="reports-eyebrow">TOP SPENDING CATEGORY</span>
              {highestExpense ? (
                <>
                  <h3>{highestExpense.name}</h3>
                  <strong>{formatCurrency(highestExpense.value)}</strong>
                  <p>
                    Your highest expense category for {formatMonth(selectedMonth)}.
                  </p>
                </>
              ) : (
                <p>No spending data available for this month.</p>
              )}
            </article>

            <article className="reports-card reports-insight-card">
              <span className="reports-eyebrow">AVERAGE MONTHLY EXPENSE</span>
              <h3>{formatCurrency(averageExpense)}</h3>
              <p>Average spending across the six-month reporting period.</p>
            </article>

            <article className="reports-card reports-insight-card">
              <span className="reports-eyebrow">TRANSACTION ACTIVITY</span>
              <h3>{monthlyTransactions.length}</h3>
              <p>
                Total income and expense records in {formatMonth(selectedMonth)}.
              </p>
            </article>
          </section>

          <section className="reports-card reports-table-card">
            <div className="reports-section-heading">
              <div>
                <span className="reports-eyebrow">FINANCIAL ACTIVITY</span>
                <h3>Recent transactions</h3>
                <p>Transactions included in this report.</p>
              </div>
              <span className="reports-record-count">
                {monthlyTransactions.length} records
              </span>
            </div>

            {monthlyTransactions.length === 0 ? (
              <div className="reports-empty-state">
                No transactions found for this month.
              </div>
            ) : (
              <div className="reports-transaction-list">
                {monthlyTransactions.slice(0, 8).map((item) => (
                  <div className="reports-transaction-row" key={item.id}>
                    <div className="reports-transaction-details">
                      <span
                        className={`reports-transaction-symbol ${
                          item.type === 'income' ? 'symbol-income' : 'symbol-expense'
                        }`}
                      >
                        {item.type === 'income' ? '↗' : '↘'}
                      </span>
                      <div>
                        <strong>
                          {item.categories?.name || 'Uncategorized'}
                        </strong>
                        <span>
                          {item.transaction_date}
                          {item.note ? ` · ${item.note}` : ''}
                        </span>
                      </div>
                    </div>

                    <strong
                      className={
                        item.type === 'income'
                          ? 'reports-income-amount'
                          : 'reports-expense-amount'
                      }
                    >
                      {item.type === 'income' ? '+' : '-'}
                      {formatCurrency(Number(item.amount))}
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

export default Reports
