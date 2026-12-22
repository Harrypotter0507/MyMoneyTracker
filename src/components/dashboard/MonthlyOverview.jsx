
import { useMemo } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
})

function MonthlyOverview({ transactions = [] }) {
  const monthlyData = useMemo(() => {
    const now = new Date()
    const months = []

    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)

      const year = date.getFullYear()
      const monthNumber = String(date.getMonth() + 1).padStart(2, '0')
      const key = `${year}-${monthNumber}`

      months.push({
        key,
        month: date.toLocaleDateString('en-IN', {
          month: 'short',
        }),
        income: 0,
        expenses: 0,
      })
    }

    const monthMap = new Map(
      months.map((month) => [month.key, month])
    )

    transactions.forEach((transaction) => {
      const monthKey = transaction.transaction_date?.slice(0, 7)
      const month = monthMap.get(monthKey)

      if (!month) return

      const amount = Number(transaction.amount)

      if (!Number.isFinite(amount)) return

      if (transaction.type === 'income') {
        month.income += amount
      } else if (transaction.type === 'expense') {
        month.expenses += amount
      }
    })

    return months
  }, [transactions])

  return (
    <section className="monthly-overview">
      <div className="section-heading">
        <h2>Monthly Overview</h2>
        <p>Income vs Expenses</p>
      </div>

      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={monthlyData}
            margin={{ top: 10, right: 10, left: 5, bottom: 5 }}
            barGap={8}
          >
            <CartesianGrid
              strokeDasharray="4 5"
              stroke="#eae8df"
              vertical={false}
            />

            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#85877f', fontSize: 12 }}
              dy={10}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#85877f', fontSize: 12 }}
              tickFormatter={(value) => `₹${value / 1000}k`}
            />

            <Tooltip
              formatter={(value, name) => [
                currencyFormatter.format(Number(value)),
                name,
              ]}
              contentStyle={{
                background: '#263b2d',
                border: '1px solid #405846',
                borderRadius: '10px',
                color: '#f5f4ef',
                boxShadow: '0 8px 20px rgba(38, 59, 45, 0.15)',
              }}
              labelStyle={{
                color: '#ffffff',
                marginBottom: '6px',
              }}
            />

            <Legend
              verticalAlign="top"
              align="right"
              iconType="circle"
              wrapperStyle={{
                paddingBottom: '20px',
                fontSize: '13px',
              }}
            />

            <Bar
              dataKey="income"
              name="Income"
              fill="#526d56"
              radius={[6, 6, 0, 0]}
              maxBarSize={38}
            />

            <Bar
              dataKey="expenses"
              name="Expenses"
              fill="#c58b78"
              radius={[6, 6, 0, 0]}
              maxBarSize={38}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}

export default MonthlyOverview
