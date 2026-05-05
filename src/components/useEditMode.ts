import { useState } from 'react'

type StringRecord = Record<string, string>

export function useEditMode<T extends StringRecord>(getInitial: () => T) {
  const [editing, setEditing] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [noChangesMsg, setNoChangesMsg] = useState(false)
  const [draft, setDraft] = useState<T>({} as T)
  const [original, setOriginal] = useState<T>({} as T)

  const changedFields = (Object.keys(draft) as (keyof T)[]).filter(
    k => draft[k] !== original[k]
  )

  function startEdit() {
    const initial = getInitial()
    setDraft(initial)
    setOriginal(initial)
    setNoChangesMsg(false)
    setEditing(true)
  }

  function cancelEdit() {
    setDraft(original)
    setEditing(false)
    setShowConfirm(false)
  }

  function setField(key: keyof T, value: string) {
    setDraft(d => ({ ...d, [key]: value }))
  }

  function requestSave() {
    const changed = (Object.keys(draft) as (keyof T)[]).filter(
      k => draft[k] !== original[k]
    )
    if (changed.length === 0) {
      setNoChangesMsg(true)
      setTimeout(() => setNoChangesMsg(false), 2500)
      return
    }
    setShowConfirm(true)
  }

  function closeConfirm() {
    setShowConfirm(false)
  }

  function finishSave() {
    setEditing(false)
    setShowConfirm(false)
  }

  return {
    editing,
    showConfirm,
    noChangesMsg,
    draft,
    original,
    changedFields: changedFields as string[],
    startEdit,
    cancelEdit,
    setField,
    requestSave,
    closeConfirm,
    finishSave,
  }
}
