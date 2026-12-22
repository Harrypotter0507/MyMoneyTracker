
import { supabase } from '../lib/supabase'

function validateBudget(month, amount) {
  const numericAmount = Number(amount)

  if (!month || !/^\d{4}-\d{2}-01$/.test(month)) {
    throw new Error('Please select a valid budget month.')
  }

  if (
    !Number.isFinite(numericAmount) ||
    numericAmount <= 0 ||
    Math.round(numericAmount * 100) !== numericAmount * 100
  ) {
    throw new Error('Enter a valid budget amount with up to two decimal places.')
  }
}

export async function getBudgets() {
  const { data, error } = await supabase
    .from('budgets')
    .select('id, month, amount, created_at, updated_at')
    .order('month', { ascending: false })

  if (error) {
    throw new Error('Unable to load budgets.')
  }

  return data
}

export async function createBudget(month, amount) {
  validateBudget(month, amount)

  const { data, error } = await supabase
    .from('budgets')
    .insert({
      month,
      amount: Number(amount),
    })
    .select()
    .single()

  if (error) {
    if (error.code === '23505') {
      throw new Error('A budget already exists for this month.')
    }

    throw new Error(error.message || 'Unable to create budget.')
  }

  return data
}

export async function updateBudget(id, month, amount) {
  validateBudget(month, amount)

  const { data, error } = await supabase
    .from('budgets')
    .update({
      month,
      amount: Number(amount),
    })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    if (error.code === '23505') {
      throw new Error('A budget already exists for this month.')
    }

    throw new Error(error.message || 'Unable to update budget.')
  }

  return data
}

export async function deleteBudget(id) {
  const { error } = await supabase
    .from('budgets')
    .delete()
    .eq('id', id)

  if (error) {
    throw new Error(error.message || 'Unable to delete budget.')
  }
}
