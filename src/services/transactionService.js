import { supabase } from '../lib/supabase'

const TRANSACTION_FIELDS =
  'id, type, amount, category_id, transaction_date, note, created_at, updated_at'

function validateTransaction(type, amount, categoryId, date, note) {
  if (!['income', 'expense'].includes(type)) {
    throw new Error('Invalid transaction type.')
  }

  const numericAmount = Number(amount)

  if (
    !Number.isFinite(numericAmount) ||
    numericAmount <= 0 ||
    numericAmount > 9999999999.99 ||
    Math.round(numericAmount * 100) !== numericAmount * 100
  ) {
    throw new Error('Enter a valid amount with up to two decimal places.')
  }

  if (!categoryId) {
    throw new Error('Please select a category.')
  }

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error('Please select a valid transaction date.')
  }

  if (date < '2000-01-01') {
    throw new Error('Transaction date cannot be before 1 January 2000.')
  }

  if (note && note.length > 500) {
    throw new Error('Note cannot exceed 500 characters.')
  }
}

function handleTransactionError(error) {
  if (error.code === '23503') {
    throw new Error(
      'The selected category is invalid, archived, or does not match the transaction type.'
    )
  }

  throw new Error(error.message || 'Something went wrong.')
}

export async function getTransactions(filters = {}) {
  let query = supabase
    .from('transactions')
    .select(`
      ${TRANSACTION_FIELDS},
      categories (
        id,
        name,
        type,
        icon,
        color
      )
    `)
    .order('transaction_date', { ascending: false })
    .order('created_at', { ascending: false })

  if (filters.type) {
    query = query.eq('type', filters.type)
  }

  if (filters.categoryId) {
    query = query.eq('category_id', filters.categoryId)
  }

  if (filters.startDate) {
    query = query.gte('transaction_date', filters.startDate)
  }

  if (filters.endDate) {
    query = query.lte('transaction_date', filters.endDate)
  }

  if (filters.search?.trim()) {
    const search = filters.search.trim().replace(/[,%()]/g, '')
    if (search) {
      query = query.ilike('note', `%${search}%`)
    }
  }

  const { data, error } = await query

  if (error) {
    throw new Error('Unable to load transactions.')
  }

  return data
}

export async function createTransaction(
  type,
  amount,
  categoryId,
  date,
  note = ''
) {
  validateTransaction(type, amount, categoryId, date, note)

  const { data, error } = await supabase
    .from('transactions')
    .insert({
      type,
      amount: Number(amount),
      category_id: categoryId,
      transaction_date: date,
      note: note.trim(),
    })
    .select(TRANSACTION_FIELDS)
    .single()

  if (error) handleTransactionError(error)

  return data
}

export async function updateTransaction(
  id,
  type,
  amount,
  categoryId,
  date,
  note = ''
) {
  validateTransaction(type, amount, categoryId, date, note)

  const { data, error } = await supabase
    .from('transactions')
    .update({
      type,
      amount: Number(amount),
      category_id: categoryId,
      transaction_date: date,
      note: note.trim(),
    })
    .eq('id', id)
    .select(TRANSACTION_FIELDS)
    .single()

  if (error) handleTransactionError(error)

  return data
}

export async function deleteTransaction(id) {
  const { error } = await supabase
    .from('transactions')
    .delete()
    .eq('id', id)

  if (error) handleTransactionError(error)
}

export async function getMonthlyTransactionSummary(startDate, endDate) {
  const { data, error } = await supabase
    .from('transactions')
    .select('type, amount')
    .gte('transaction_date', startDate)
    .lte('transaction_date', endDate)

  if (error) {
    throw new Error('Unable to calculate monthly summary.')
  }

  return data.reduce(
    (summary, transaction) => {
      const amount = Number(transaction.amount)

      if (transaction.type === 'income') {
        summary.income += amount
      } else {
        summary.expenses += amount
      }

      summary.net = summary.income - summary.expenses

      return summary
    },
    {
      income: 0,
      expenses: 0,
      net: 0,
    }
  )
}