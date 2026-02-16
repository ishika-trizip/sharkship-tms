"use client"

import { useState } from "react"

export type MasterFormMode = "create" | "edit"

export interface MasterFormState<T> {
  open: boolean
  mode: MasterFormMode
  data: T | null
}

export function useMasterForm<T>() {
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<MasterFormMode>("create")
  const [data, setData] = useState<T | null>(null)

  const openCreate = () => {
    setMode("create")
    setData(null)
    setOpen(true)
  }

  const openEdit = (row: T) => {
    setMode("edit")
    setData(row)
    setOpen(true)
  }

  const openView = (row: T) => {
    setData(row)
    setOpen(true)
    // View mode can be added later
  }

  const close = () => {
    setOpen(false)
  }

  return {
    open,
    mode,
    data,
    openCreate,
    openEdit,
    openView,
    close,
  }
}
