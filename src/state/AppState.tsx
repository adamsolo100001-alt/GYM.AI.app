import { createContext, useContext, useEffect, useRef, useState } from 'react'
import type { Dispatch, ReactNode, SetStateAction } from 'react'
import type { AppData } from '../data/types.ts'
import { initialData, load, storageKey } from './storage.ts'

interface Context {
  data: AppData
  update: Dispatch<SetStateAction<AppData>>
  reset: () => void
  notify: (message: string) => void
}

const StateContext = createContext<Context | null>(null)

export function useApp() {
  const context = useContext(StateContext)
  if (!context) throw new Error('App state is unavailable')
  return context
}

export function AppState({ children }: { children: ReactNode }) {
  const [boot] = useState(load)
  const [data, update] = useState(boot.data)
  const [warning, setWarning] = useState(boot.warning)
  const [toast, setToast] = useState('')
  const timeout = useRef<number | undefined>(undefined)

  useEffect(() => {
    if (warning) return
    try {
      if (data === initialData) localStorage.removeItem(storageKey)
      else localStorage.setItem(storageKey, JSON.stringify(data))
    } catch {
      setWarning(
        'Storage is unavailable or full. New changes are temporary. Export your data in Profile before closing.',
      )
    }
  }, [data, warning])

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', data.preferences.reduceMotion)
  }, [data.preferences.reduceMotion])

  function notify(message: string) {
    setToast(message)
    window.clearTimeout(timeout.current)
    timeout.current = window.setTimeout(() => setToast(''), 2600)
  }

  function reset() {
    update(initialData)
    setWarning('')
    notify('Local training data cleared')
  }

  return (
    <StateContext.Provider value={{ data, update, reset, notify }}>
      {warning && (
        <div className="storage-warning" role="alert">
          {warning}
        </div>
      )}
      {children}
      <div role="status" className="toast-region">
        {toast && (
          <div className="toast" key={toast}>
            {toast}
          </div>
        )}
      </div>
    </StateContext.Provider>
  )
}
