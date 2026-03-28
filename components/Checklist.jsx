import { useMemo, useState } from 'react'
import { useLang } from '../context/LangContext.jsx'
import { generateChecklist, getChecklistUiCopy } from '../utils/checklistEngine.js'

function moveItem(items, fromIndex, delta) {
  const toIndex = fromIndex + delta
  if (toIndex < 0 || toIndex >= items.length) return items
  const next = [...items]
  const [item] = next.splice(fromIndex, 1)
  next.splice(toIndex, 0, item)
  return next
}

export default function Checklist({
  items = [],
  done = {},
  onChange,
  onItemsChange,
}) {
  const { lang } = useLang()
  const copy = getChecklistUiCopy(lang)

  const normalizedItems = useMemo(() => {
    if (Array.isArray(items) && items.length) return items
    return generateChecklist({ lang })
  }, [items, lang])

  const categories = useMemo(() => {
    const set = new Set(
      normalizedItems.map((item) => item?.cat).filter(Boolean),
    )
    set.add(copy.customCategory)
    return [...set]
  }, [normalizedItems, copy.customCategory])

  const [newText, setNewText] = useState('')
  const [newCategory, setNewCategory] = useState(categories[0] || copy.customCategory)

  const toggleDone = (itemId) => {
    const next = { ...(done || {}), [itemId]: !done?.[itemId] }
    onChange?.(next)
  }

  const removeItem = (itemId) => {
    const nextItems = normalizedItems.filter((item) => item.id !== itemId)
    onItemsChange?.(nextItems)
    if (done && Object.prototype.hasOwnProperty.call(done, itemId)) {
      const nextDone = { ...done }
      delete nextDone[itemId]
      onChange?.(nextDone)
    }
  }

  const reorder = (index, delta) => {
    const nextItems = moveItem(normalizedItems, index, delta)
    onItemsChange?.(nextItems)
  }

  const addItem = () => {
    const text = newText.trim()
    if (!text) return
    const nextItems = [
      ...normalizedItems,
      {
        id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        cat: newCategory || copy.customCategory,
        text,
        source: 'custom',
      },
    ]
    onItemsChange?.(nextItems)
    setNewText('')
  }

  let lastCategory = null

  return (
    <div className="checklist-wrap">
      {normalizedItems.map((item, index) => {
        const isDone = Boolean(done?.[item.id])
        const showCategory = item.cat !== lastCategory
        lastCategory = item.cat
        return (
          <div key={item.id}>
            {showCategory && <div className="cl-cat">{item.cat}</div>}
            <div className={`cl-item${isDone ? ' done' : ''}`}>
              <button
                type="button"
                className="cl-box"
                onClick={() => toggleDone(item.id)}
                aria-label={isDone ? 'Uncheck' : 'Check'}
              >
                {isDone ? '✓' : ''}
              </button>
              <div className="cl-text">{item.text}</div>
              <div className="cl-controls">
                <button
                  type="button"
                  className="cl-icon-btn"
                  onClick={() => reorder(index, -1)}
                  disabled={index === 0}
                  title={copy.moveUp}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="cl-icon-btn"
                  onClick={() => reorder(index, 1)}
                  disabled={index === normalizedItems.length - 1}
                  title={copy.moveDown}
                >
                  ↓
                </button>
                <button
                  type="button"
                  className="cl-icon-btn danger"
                  onClick={() => removeItem(item.id)}
                  title={copy.remove}
                >
                  ×
                </button>
              </div>
            </div>
          </div>
        )
      })}

      <div className="cl-add">
        <div className="cl-add-row">
          <select
            className="form-input cl-inline-select"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <button type="button" className="btn-primary cl-add-btn" onClick={addItem}>
            {copy.addButton}
          </button>
        </div>
        <input
          className="form-input"
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          placeholder={copy.addPlaceholder}
          onKeyDown={(e) => {
            if (e.key === 'Enter') addItem()
          }}
        />
      </div>
    </div>
  )
}
