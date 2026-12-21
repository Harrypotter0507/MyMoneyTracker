
import { useEffect, useMemo, useState } from 'react'
import {
  getCategories,
  getCategoryUsageCounts,
  createCategory,
  updateCategory,
  archiveCategory,
  restoreCategory,
} from '../services/categoryService'

const suggestions = {
  expense: [
    { name: 'Food', icon: '🍔', color: '#C58B78' },
    { name: 'Groceries', icon: '🛒', color: '#8B9D77' },
    { name: 'Rent', icon: '🏠', color: '#8B83A8' },
    { name: 'Restaurants', icon: '🍽️', color: '#C58B78' },
    { name: 'Food Delivery', icon: '🥡', color: '#D19B62' },
    { name: 'Transport', icon: '🚗', color: '#6486A0' },
    { name: 'Fuel', icon: '⛽', color: '#B28A58' },
    { name: 'Shopping', icon: '🛍️', color: '#B47D9A' },
    { name: 'Clothing', icon: '👕', color: '#8D83A8' },
    { name: 'Movies', icon: '🎬', color: '#8C82A6' },
    { name: 'Entertainment', icon: '🎮', color: '#9A83B1' },
    { name: 'Electricity', icon: '💡', color: '#C29A53' },
    { name: 'Water', icon: '💧', color: '#6495B5' },
    { name: 'Mobile', icon: '📱', color: '#6E91A0' },
    { name: 'Internet', icon: '🌐', color: '#6486A0' },
    { name: 'Healthcare', icon: '🏥', color: '#B47777' },
    { name: 'Medicines', icon: '💊', color: '#B47777' },
    { name: 'Education', icon: '📚', color: '#8B83A8' },
    { name: 'Travel', icon: '✈️', color: '#6486A0' },
    { name: 'Subscriptions', icon: '📺', color: '#8D83A8' },
    { name: 'Insurance', icon: '🛡️', color: '#688D78' },
    { name: 'EMI / Loans', icon: '🏦', color: '#A38A68' },
    { name: 'Personal Care', icon: '🧴', color: '#B47D9A' },
    { name: 'Gifts', icon: '🎁', color: '#C58B78' },
  ],
  income: [
    { name: 'Salary', icon: '💼', color: '#688D78' },
    { name: 'Freelancing', icon: '💻', color: '#6486A0' },
    { name: 'Business Income', icon: '🏢', color: '#688D78' },
    { name: 'Part-time Job', icon: '👨‍💻', color: '#6486A0' },
    { name: 'Bonus', icon: '🎉', color: '#C29A53' },
    { name: 'Investment Returns', icon: '📈', color: '#688D78' },
    { name: 'Bank Interest', icon: '🏦', color: '#6486A0' },
    { name: 'Rental Income', icon: '🏠', color: '#8B83A8' },
    { name: 'Cashback', icon: '💰', color: '#8B9D77' },
    { name: 'Refunds', icon: '↩️', color: '#6486A0' },
    { name: 'Gifts Received', icon: '🎁', color: '#C58B78' },
    { name: 'Commission', icon: '🤝', color: '#8B9D77' },
    { name: 'Scholarship', icon: '🎓', color: '#8B83A8' },
    { name: 'Other Income', icon: '💵', color: '#688D78' },
  ],
}

const iconOptions = [
  '📁', '🍔', '🛒', '🏠', '🍽️', '🥡', '🚗', '⛽',
  '🛍️', '👕', '🎬', '🎮', '💡', '💧', '📱', '🌐',
  '🏥', '💊', '📚', '✈️', '📺', '🛡️', '🏦', '🧴',
  '🎁', '💼', '💻', '🏢', '🎉', '📈', '💰', '🎓',
  '💵', '🤝', '🏋️', '🐾', '☕', '🎵',
]

function Categories() {
  const [categories, setCategories] = useState([])
  const [usageCounts, setUsageCounts] = useState({})
  const [name, setName] = useState('')
  const [type, setType] = useState('expense')
  const [icon, setIcon] = useState('📁')
  const [color, setColor] = useState('#688D78')
  const [editingId, setEditingId] = useState(null)
  const [originalType, setOriginalType] = useState('expense')
  const [search, setSearch] = useState('')
  const [showArchived, setShowArchived] = useState(false)
  const [showAllSuggestions, setShowAllSuggestions] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadData() {
      try {
        const [categoryData, usageData] = await Promise.all([
          getCategories(true),
          getCategoryUsageCounts(),
        ])

        if (isMounted) {
          setCategories(categoryData)
          setUsageCounts(usageData)
        }
      } catch (error) {
        if (isMounted) setError(error.message)
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    loadData()

    return () => {
      isMounted = false
    }
  }, [])

  const resetForm = () => {
    setName('')
    setType('expense')
    setIcon('📁')
    setColor('#688D78')
    setEditingId(null)
    setOriginalType('expense')
    setError('')
    setSuccess('')
    setShowAllSuggestions(false)
  }

  const matchingSuggestions = useMemo(() => {
    const current = suggestions[type]
    const searchText = name.trim().toLowerCase()

    if (!searchText) {
      return current.slice(0, showAllSuggestions ? current.length : 8)
    }

    return current.filter((item) =>
      item.name.toLowerCase().includes(searchText)
    ).slice(0, 8)
  }, [name, type, showAllSuggestions])

  const handleSuggestion = (item) => {
    setName(item.name)
    setIcon(item.icon)
    setColor(item.color)
    setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    setSaving(true)

    try {
      if (editingId) {
        const updated = await updateCategory(
          editingId,
          name,
          type,
          icon,
          color,
          originalType
        )

        setCategories((current) =>
          current.map((item) =>
            item.id === editingId ? updated : item
          ).sort((a, b) => a.name.localeCompare(b.name))
        )

        setSuccess('Category updated successfully.')
      } else {
        const created = await createCategory(name, type, icon, color)

        setCategories((current) =>
          [...current, created].sort((a, b) =>
            a.name.localeCompare(b.name)
          )
        )

        setSuccess('Category added successfully.')
      }

      setName('')
      setIcon('📁')
      setColor('#688D78')
      setEditingId(null)
      setOriginalType('expense')
    } catch (error) {
      setError(error.message)
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (category) => {
    setEditingId(category.id)
    setName(category.name)
    setType(category.type)
    setOriginalType(category.type)
    setIcon(category.icon)
    setColor(category.color)
    setError('')
    setSuccess('')
  }

  const handleArchive = async (category) => {
    if (!window.confirm(`Archive "${category.name}"?`)) return

    setError('')
    setSuccess('')

    try {
      await archiveCategory(category.id)

      setCategories((current) =>
        current.map((item) =>
          item.id === category.id
            ? { ...item, is_archived: true }
            : item
        )
      )

      if (editingId === category.id) resetForm()

      setSuccess('Category archived successfully.')
    } catch (error) {
      setError(error.message)
    }
  }

  const handleRestore = async (category) => {
    setError('')
    setSuccess('')

    try {
      await restoreCategory(category.id)

      setCategories((current) =>
        current.map((item) =>
          item.id === category.id
            ? { ...item, is_archived: false }
            : item
        )
      )

      setSuccess('Category restored successfully.')
    } catch (error) {
      setError(error.message)
    }
  }

  const activeCategories = categories.filter(
    (item) => !item.is_archived
  )

  const archivedCategories = categories.filter(
    (item) => item.is_archived
  )

  const filteredCategories = (items) =>
    items.filter((item) =>
      item.name.toLowerCase().includes(search.toLowerCase())
    )

  const renderCategoryList = (items, categoryType) => (
    <div className={`category-list-card ${categoryType}-card`}>
      <div className="category-list-heading">
        <div>
          <span className={`category-indicator ${categoryType}-indicator`} />
          <h3>{categoryType === 'income' ? 'Income' : 'Expenses'}</h3>
        </div>
        <span className="category-count">{items.length}</span>
      </div>

      <p className="category-list-description">
        {categoryType === 'income'
          ? 'Money coming into your account.'
          : 'Money going out of your account.'}
      </p>

      {items.length === 0 ? (
        <p className="category-empty">No categories found.</p>
      ) : (
        items.map((category) => (
          <div className="category-item" key={category.id}>
            <span
              className="category-custom-icon"
              style={{
                backgroundColor: `${category.color}20`,
                color: category.color,
              }}
            >
              {category.icon}
            </span>

            <div className="category-item-information">
              <span className="category-item-name">{category.name}</span>
              <span className="category-usage">
                {usageCounts[category.id] || 0} transactions
              </span>
            </div>

            <div className="category-actions">
              {category.is_archived ? (
                <button
                  type="button"
                  onClick={() => handleRestore(category)}
                >
                  Restore
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => handleEdit(category)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleArchive(category)}
                  >
                    Archive
                  </button>
                </>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  )

  return (
    <div className="categories-page">
      <section className="categories-hero">
        <div>
          <p className="category-eyebrow">YOUR FINANCIAL SPACE</p>
          <h2>Categories</h2>
          <p className="categories-subtitle">
            Give every rupee a place. Organize your income
            and spending with clarity.
          </p>
        </div>

        <div className="categories-hero-count">
          <span>{activeCategories.length}</span>
          <p>Active categories</p>
        </div>
      </section>

      <section className="category-form-card">
        <div className="category-form-heading">
          <p className="category-eyebrow">
            {editingId ? 'MAKE A CHANGE' : 'GET ORGANIZED'}
          </p>
          <h3>{editingId ? 'Edit category' : 'Create a category'}</h3>
          <p className="category-form-description">
            {editingId
              ? 'Update your category details.'
              : 'Choose a suggestion or create your own category.'}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="category-form-field">
            <label htmlFor="category-type">Category type</label>
            <select
              id="category-type"
              value={type}
              onChange={(event) => setType(event.target.value)}
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>

          <div className="category-form-field">
            <label htmlFor="category-name">Category name</label>
            <input
              id="category-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Groceries, Salary, Travel"
              maxLength={50}
              required
            />
          </div>

          <div className="category-suggestions">
            <div className="category-suggestion-heading">
              <span>Suggested categories</span>
              <button
                type="button"
                onClick={() =>
                  setShowAllSuggestions((current) => !current)
                }
              >
                {showAllSuggestions ? 'Show less' : 'View all'}
              </button>
            </div>

            <div className="category-suggestion-list">
              {matchingSuggestions.map((item) => (
                <button
                  type="button"
                  className="category-suggestion-chip"
                  key={item.name}
                  onClick={() => handleSuggestion(item)}
                >
                  {item.icon} {item.name}
                </button>
              ))}

              {matchingSuggestions.length === 0 && (
                <p className="category-empty">
                  No matching suggestions. You can use your custom name.
                </p>
              )}
            </div>
          </div>

          <div className="category-customization">
            <div className="category-form-field">
              <label htmlFor="category-icon">Choose icon</label>
              <select
                id="category-icon"
                value={icon}
                onChange={(event) => setIcon(event.target.value)}
              >
                {iconOptions.map((item) => (
                  <option value={item} key={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="category-form-field">
              <label htmlFor="category-color">Choose colour</label>
              <div className="category-color-control">
                <input
                  id="category-color"
                  type="color"
                  value={color}
                  onChange={(event) => setColor(event.target.value)}
                  aria-label="Choose category colour"
                />
                <span>Custom colour</span>
              </div>
            </div>
          </div>

          <div className="category-preview">
            <span
              className="category-custom-icon"
              style={{
                backgroundColor: `${color}20`,
                color,
              }}
            >
              {icon}
            </span>
            <div>
              <strong>{name || 'Category preview'}</strong>
              <p>{type === 'income' ? 'Income category' : 'Expense category'}</p>
            </div>
          </div>

          <div className="category-form-buttons">
            <button type="submit" disabled={saving}>
              {saving
                ? 'Saving...'
                : editingId
                  ? 'Save changes'
                  : '+ Add category'}
            </button>

            {editingId && (
              <button type="button" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>

        {error && <p className="category-error" role="alert">{error}</p>}
        {success && <p className="category-success" role="status">{success}</p>}
      </section>

      <section className="categories-collection">
        <div className="categories-collection-heading">
          <div>
            <p className="category-eyebrow">YOUR COLLECTION</p>
            <h3>Manage your categories</h3>
          </div>
          <span>{activeCategories.length} active</span>
        </div>

        <input
          className="category-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search categories..."
          aria-label="Search categories"
        />

        {loading ? (
          <p className="category-loading">Loading categories...</p>
        ) : (
          <div className="category-lists">
            {renderCategoryList(
              filteredCategories(
                activeCategories.filter((item) => item.type === 'income')
              ),
              'income'
            )}

            {renderCategoryList(
              filteredCategories(
                activeCategories.filter((item) => item.type === 'expense')
              ),
              'expense'
            )}
          </div>
        )}
      </section>

      <section className="categories-archived-section">
        <button
          type="button"
          className="category-archive-toggle"
          onClick={() => setShowArchived((current) => !current)}
        >
          {showArchived ? 'Hide' : 'Show'} archived categories
          ({archivedCategories.length})
        </button>

        {showArchived && (
          <div className="category-lists">
            {renderCategoryList(
              filteredCategories(
                archivedCategories.filter((item) => item.type === 'income')
              ),
              'income'
            )}

            {renderCategoryList(
              filteredCategories(
                archivedCategories.filter((item) => item.type === 'expense')
              ),
              'expense'
            )}
          </div>
        )}
      </section>
    </div>
  )
}

export default Categories
