import { useEffect, useMemo, useState } from 'react'
import { initialAdminData } from '../data/admin/mockData'
import { AdminDataContext } from './adminContextValue'

const STORAGE_KEY = 'minilemon-admin-prototype'

function readSavedData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return initialAdminData
    const parsed = JSON.parse(saved)
    return { ...initialAdminData, ...parsed }
  } catch (error) {
    console.error('Data prototype admin tidak dapat dibaca dari localStorage.', error)
    return initialAdminData
  }
}

function withoutTemporaryUrls(value) {
  if (Array.isArray(value)) return value.map(withoutTemporaryUrls)
  if (!value || typeof value !== 'object') {
    return typeof value === 'string' && value.startsWith('blob:') ? '' : value
  }
  return Object.fromEntries(
    Object.entries(value).map(([key, child]) => [key, withoutTemporaryUrls(child)]),
  )
}

export function AdminDataProvider({ children }) {
  const [data, setData] = useState(readSavedData)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(withoutTemporaryUrls(data)))
    } catch (error) {
      console.error('Perubahan prototype admin gagal disimpan ke localStorage.', error)
    }
  }, [data])

  const value = useMemo(() => ({ data, setData }), [data])

  return <AdminDataContext.Provider value={value}>{children}</AdminDataContext.Provider>
}
