
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import useAuth from '../../context/useAuth'
import { signOut } from '../../services/authService'
import '../../styles/dashboard.css'

function DashboardLayout() {
  const { user } = useAuth()
  const location = useLocation()

  const pageTitles = {
    '/': 'Dashboard',
    '/transactions': 'Transactions',
    '/categories': 'Categories',
    '/budgets': 'Budgets',
    '/reports': 'Reports',
  }

  const pageTitle = pageTitles[location.pathname] || 'MyMoneyTracker'

  const handleLogout = async () => {
    try {
      await signOut()
    } catch (error) {
      console.error('Logout failed:', error.message)
    }
  }

  const navigation = [
    { label: 'Dashboard', path: '/', end: true },
    { label: 'Transactions', path: '/transactions' },
    { label: 'Categories', path: '/categories' },
    { label: 'Budgets', path: '/budgets' },
    { label: 'Reports', path: '/reports' },
  ]

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark">
  <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="1.5" />
    <path d="M24 11V36" stroke="currentColor" strokeWidth="1.6" />
    <path d="M12 19H36" stroke="currentColor" strokeWidth="1.6" />
    <path d="M15 19L10 29H20L15 19Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M33 19L28 29H38L33 19Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M18 36H30" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
</div>
          <div>
            <h2>MyMoneyTracker</h2>
            <p>PERSONAL FINANCE</p>
          </div>
        </div>

        <div className="sidebar-navigation">
          <p className="sidebar-label">WORKSPACE</p>

          <nav>
            {navigation.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                className={({ isActive }) =>
                  isActive ? 'sidebar-link active' : 'sidebar-link'
                }
              >
                <span className="sidebar-link-indicator" />
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">U</div>
            <div className="sidebar-user-details">
              <span>YOUR ACCOUNT</span>
              <p title={user?.email}>{user?.email}</p>
            </div>
          </div>

          <button
            className="sidebar-logout"
            onClick={handleLogout}
          >
            <span>↗</span>
            Log out
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p className="header-eyebrow">YOUR FINANCIAL SPACE</p>
            <h1>{pageTitle}</h1>
          </div>
          <span className="header-date">
            {new Date().toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </span>
        </header>

        <section className="dashboard-content">
          <Outlet />
        </section>
      </main>
    </div>
  )
}

export default DashboardLayout
