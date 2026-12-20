import { useState } from 'react'
import useAuth from '../context/useAuth'
import { signOut } from '../services/authService'

function Dashboard() {
  const { user } = useAuth()
  const [error, setError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)

  const handleLogout = async () => {
    setError('')
    setLoggingOut(true)

    try {
      await signOut()
    } catch (error) {
      setError(error.message)
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <main>
      <h1>MyMoneyTracker</h1>

      <p>Welcome to your dashboard.</p>

      <p>Logged in as: {user?.email}</p>

      {error && <p role="alert">{error}</p>}

      <button onClick={handleLogout} disabled={loggingOut}>
        {loggingOut ? 'Logging out...' : 'Logout'}
      </button>
    </main>
  )
}

export default Dashboard