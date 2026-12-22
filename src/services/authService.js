
import { supabase } from '../lib/supabase'

export async function signUp(name, email, password) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: name,
      },
    },
  })

  if (error) {
    throw new Error(error.message)
  }

  return data
}

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    if (error.status === 429) {
      throw new Error('Too many login attempts. Please try again later.')
    }

    throw new Error('Invalid email or password. Please try again.')
  }

  return data
}

export async function signOut() {
  const { error } = await supabase.auth.signOut({
    scope: 'local',
  })

  if (error) {
    throw new Error('Unable to log out. Please try again.')
  }
}

export async function resetPassword(email) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  })

  if (error) {
    throw new Error(error.message)
  }
}
