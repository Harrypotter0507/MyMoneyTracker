import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { AuthContext } from './AuthContext'

function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (!isMounted || event === 'INITIAL_SESSION') return

      setSession(newSession)
      setUser(newSession?.user ?? null)
      setLoading(false)
    })

    const checkSession = async () => {
      const { data, error } = await supabase.auth.getSession()

      if (!isMounted) return

      if (error || !data.session) {
        setSession(null)
        setUser(null)
        setLoading(false)
        return
      }

      const { data: userData, error: userError } =
        await supabase.auth.getUser()

      if (!isMounted) return

      if (userError || !userData.user) {
        setSession(null)
        setUser(null)
      } else {
        setSession(data.session)
        setUser(userData.user)
      }

      setLoading(false)
    }

    checkSession()

    return () => {
      isMounted = false
      subscription.unsubscribe()
    }
  }, [])

  return (
    <AuthContext.Provider value={{ session, user, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export default AuthProvider