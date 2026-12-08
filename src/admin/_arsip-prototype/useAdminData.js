import { useContext } from 'react'
import { AdminDataContext } from './adminContextValue'

export function useAdminData() {
  const context = useContext(AdminDataContext)
  if (!context) throw new Error('useAdminData harus digunakan di dalam AdminDataProvider.')
  return context
}
