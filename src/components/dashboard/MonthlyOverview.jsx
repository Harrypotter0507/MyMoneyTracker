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

const monthlyData = [
  { month: 'Jan', income: 25000, expenses: 15000 },
  { month: 'Feb', income: 30000, expenses: 18000 },
  { month: 'Mar', income: 28000, expenses: 16000 },
  { month: 'Apr', income: 35000, expenses: 22000 },
  { month: 'May', income: 32000, expenses: 19000 },
  { month: 'Jun', income: 40000, expenses: 25000 },
]

function MonthlyOverview() {
  return (
    <section className="monthly-overview">
      <div className="section-heading">
        <h2>Monthly Overview</h2>
        <p>Income vs Expenses</p>
      </div>

      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />

            <XAxis dataKey="month" stroke="#94a3b8" />

            <YAxis stroke="#94a3b8" />

            <Tooltip
              contentStyle={{
                background: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '8px',
              }}
            />

            <Legend />

            <Bar
              dataKey="income"
              name="Income"
              fill="#38bdf8"
              radius={[5, 5, 0, 0]}
            />

            <Bar
              dataKey="expenses"
              name="Expenses"
              fill="#f87171"
              radius={[5, 5, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}

export default MonthlyOverview