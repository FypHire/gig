'use client'

import React, { createContext, useContext, useState } from 'react'
import { X } from 'lucide-react'

const ToastContext = createContext<((message: string, type?: string) => void) | null>(null)

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
    const [toasts, setToasts] = useState<Array<{ id: number; message: string; type: string }>>([])

    const addToast = (message: string, type = 'success') => {
        const id = Date.now()
        setToasts(prev => [...prev, { id, message, type }])
        setTimeout(() => removeToast(id), 5000)
    }

    const removeToast = (id: number) => {
        setToasts(prev => prev.filter(toast => toast.id !== id))
    }

    return (
        <ToastContext.Provider value={addToast}>
            {children}
            <div className="fixed top-5 right-5 z-[100] space-y-3">
                {toasts.map(toast => (
                    <div
                        key={toast.id}
                        className={`p-4 rounded-xl shadow-2xl max-w-sm transform transition-all duration-300 ease-out animate-fade-in-up
                            ${toast.type === 'success' ? 'bg-primary text-black' : toast.type === 'danger' ? 'bg-danger text-white' : 'bg-accent text-black'}`
                        }
                    >
                        <div className="flex items-start">
                            <span className="mr-3 text-xl">{toast.type === 'success' ? '✨' : toast.type === 'danger' ? '🚨' : '💡'}</span>
                            <div className="flex-1">
                                <p className="font-semibold">{toast.type.charAt(0).toUpperCase() + toast.type.slice(1)}</p>
                                <p className="text-sm opacity-90">{toast.message}</p>
                            </div>
                            <button onClick={() => removeToast(toast.id)} className={`ml-4 -mt-1 opacity-70 hover:opacity-100 transition ${toast.type === 'danger' ? 'text-white' : 'text-black'}`}>
                                <X size={16} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    )
}

export const useToast = () => useContext(ToastContext)
