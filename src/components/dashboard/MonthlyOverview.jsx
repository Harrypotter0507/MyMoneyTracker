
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
              formatter={(value) => [
                `₹${Number(value).toLocaleString('en-IN')}`,
                undefined,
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
