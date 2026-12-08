import { createContext, useContext } from 'react'

export const ToastContext = createContext(null)
export const AdminSystemContext = createContext({ system: null })

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast harus dipakai di dalam ToastProvider.')
  return context
}

export const useAdminSystem = () => useContext(AdminSystemContext)
