import { supabase } from '../lib/supabase'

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