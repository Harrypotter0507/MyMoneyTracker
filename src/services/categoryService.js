
import { supabase } from '../lib/supabase'

const CATEGORY_FIELDS = 'id, name, type, icon, color, is_archived, created_at'

function validateCategory(name, type, icon, color) {
  if (!name.trim()) {
    throw new Error('Category name cannot be empty.')
  }

  if (!['income', 'expense'].includes(type)) {
    throw new Error('Invalid category type.')
  }

  if (!icon || icon.length > 16) {
    throw new Error('Invalid category icon.')
  }

  if (!/^#[0-9A-Fa-f]{6}$/.test(color)) {
    throw new Error('Invalid category colour.')
  }
}

function handleCategoryError(error) {
  if (error.code === '23505') {
    throw new Error('A category with this name already exists in this section.')
  }

  if (error.code === '23503') {
    throw new Error(
      'This category is already used by transactions. Its type cannot be changed.'
    )
  }

  throw new Error(error.message || 'Something went wrong.')
}

export async function getCategories(includeArchived = false) {
  let query = supabase
    .from('categories')
    .select(CATEGORY_FIELDS)
    .order('name', { ascending: true })

  if (!includeArchived) {
    query = query.eq('is_archived', false)
  }

  const { data, error } = await query

  if (error) {
    throw new Error('Unable to load categories.')
  }

  return data
}

export async function getCategoryUsageCounts() {
  const { data, error } = await supabase
    .from('transactions')
    .select('category_id')

  if (error) {
    throw new Error('Unable to load category usage.')
  }

  return data.reduce((counts, transaction) => {
    counts[transaction.category_id] =
      (counts[transaction.category_id] || 0) + 1

    return counts
  }, {})
}

export async function createCategory(name, type, icon, color) {
  validateCategory(name, type, icon, color)

  const { data, error } = await supabase
    .from('categories')
    .insert({
      name: name.trim(),
      type,
      icon,
      color,
    })
    .select(CATEGORY_FIELDS)
    .single()

  if (error) handleCategoryError(error)

  return data
}

export async function updateCategory(
  id,
  name,
  type,
  icon,
  color,
  originalType
) {
  validateCategory(name, type, icon, color)

  if (type !== originalType) {
    const { count, error: countError } = await supabase
      .from('transactions')
      .select('id', { count: 'exact', head: true })
      .eq('category_id', id)

    if (countError) {
      throw new Error('Unable to check category usage.')
    }

    if (count > 0) {
      throw new Error(
        'This category has existing transactions. Create a new category to use the other type.'
      )
    }
  }

  const { data, error } = await supabase
    .from('categories')
    .update({
      name: name.trim(),
      type,
      icon,
      color,
    })
    .eq('id', id)
    .select(CATEGORY_FIELDS)
    .single()

  if (error) handleCategoryError(error)

  return data
}

export async function archiveCategory(id) {
  const { data, error } = await supabase
    .from('categories')
    .update({ is_archived: true })
    .eq('id', id)
    .select(CATEGORY_FIELDS)
    .single()

  if (error) handleCategoryError(error)

  return data
}

export async function restoreCategory(id) {
  const { data, error } = await supabase
    .from('categories')
    .update({ is_archived: false })
    .eq('id', id)
    .select(CATEGORY_FIELDS)
    .single()

  if (error) handleCategoryError(error)

  return data
}
