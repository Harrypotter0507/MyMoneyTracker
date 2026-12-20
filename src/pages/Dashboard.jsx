import MonthlyOverview from '../components/dashboard/MonthlyOverview'

function Dashboard() {
  return (
    <div className="dashboard-page">
      <div className="dashboard-welcome">
        <h2>Welcome to MyMoneyTracker</h2>
        <p>Here is your financial overview.</p>
      </div>

      <div className="summary-grid">
        <div className="summary-card">
          <p>Total Balance</p>
          <h2>₹0.00</h2>
        </div>

        <div className="summary-card">
          <p>Total Income</p>
          <h2>₹0.00</h2>
        </div>

        <div className="summary-card">
          <p>Total Expenses</p>
          <h2>₹0.00</h2>
        </div>
      </div>

      <MonthlyOverview />
    </div>
  )
}

export default Dashboard