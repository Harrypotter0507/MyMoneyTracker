import { NavLink, Outlet } from 'react-router-dom'
import useAuth from '../../context/useAuth'
import { signOut } from '../../services/authService'
import '../../styles/dashboard.css'

function DashboardLayout() {
  const { user } = useAuth()

  const handleLogout = async () => {
    try {
      await signOut()
    } catch (error) {
      console.error('Logout failed:', error.message)
    }
  }

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <h2>MyMoneyTracker</h2>

        <nav>
          <NavLink to="/">Dashboard</NavLink>
          <NavLink to="/transactions">Transactions</NavLink>
          <NavLink to="/categories">Categories</NavLink>
          <NavLink to="/budgets">Budgets</NavLink>
          <NavLink to="/reports">Reports</NavLink>
        </nav>

        <div className="sidebar-footer">
          <p>{user?.email}</p>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <h1>Dashboard</h1>
        </header>

        <section className="dashboard-content">
          <Outlet />
        </section>
      </main>
    </div>
  )
}

export default DashboardLayout