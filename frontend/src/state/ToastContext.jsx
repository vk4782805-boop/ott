import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const ToastContext = createContext({
  push: () => {},
})

export function useToast() {
  return useContext(ToastContext)
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const push = useCallback((message, tone = 'info') => {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }])
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3400)
  }, [])

  const value = useMemo(() => ({ push }), [push])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-6 right-4 z-[100] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`fade-up pointer-events-auto rounded-lg border px-4 py-3 text-sm shadow-2xl ${
              toast.tone === 'error'
                ? 'border-red-500/40 bg-red-950/90 text-red-50'
                : toast.tone === 'success'
                  ? 'border-prime/40 bg-[#1b1b1b]/95 text-white'
                  : 'border-white/10 bg-elevated/95 text-white'
            }`}
          >
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
