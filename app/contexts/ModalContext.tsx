'use client'

import React, { createContext, useContext, useState, useCallback } from 'react'
import Modal from '../components/Modal'

export interface ModalState {
  isOpen: boolean
  title: string
  message: string
  type?: 'success' | 'error' | 'warning' | 'info'
  confirmText?: string
  cancelText?: string
  onConfirm?: () => void
  onCancel?: () => void
  showCancel?: boolean
  showConfirm?: boolean
}

interface ModalContextType {
  showModal: (modal: Omit<ModalState, 'isOpen'>) => void
  hideModal: () => void
  showSuccess: (message: string, title?: string) => void
  showError: (message: string, title?: string) => void
  showWarning: (message: string, title?: string) => void
  showInfo: (message: string, title?: string) => void
  showConfirm: (message: string, onConfirm: () => void, title?: string) => void
}

const ModalContext = createContext<ModalContextType | undefined>(undefined)

export const useModal = () => {
  const context = useContext(ModalContext)
  if (!context) {
    throw new Error('useModal must be used within a ModalProvider')
  }
  return context
}

export const ModalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [modal, setModal] = useState<ModalState>({
    isOpen: false,
    title: '',
    message: '',
    type: 'info'
  })

  const showModal = useCallback((modalData: Omit<ModalState, 'isOpen'>) => {
    setModal({
      ...modalData,
      isOpen: true
    })
  }, [])

  const hideModal = useCallback(() => {
    setModal(prev => ({ ...prev, isOpen: false }))
  }, [])

  const showSuccess = useCallback((message: string, title: string = 'Success') => {
    showModal({
      title,
      message,
      type: 'success',
      confirmText: 'OK'
    })
  }, [showModal])

  const showError = useCallback((message: string, title: string = 'Error') => {
    showModal({
      title,
      message,
      type: 'error',
      confirmText: 'OK'
    })
  }, [showModal])

  const showWarning = useCallback((message: string, title: string = 'Warning') => {
    showModal({
      title,
      message,
      type: 'warning',
      confirmText: 'OK'
    })
  }, [showModal])

  const showInfo = useCallback((message: string, title: string = 'Information') => {
    showModal({
      title,
      message,
      type: 'info',
      confirmText: 'OK'
    })
  }, [showModal])

  const showConfirm = useCallback((message: string, onConfirm: () => void, title: string = 'Confirm') => {
    showModal({
      title,
      message,
      type: 'warning',
      confirmText: 'Yes',
      cancelText: 'No',
      onConfirm,
      showCancel: true,
      showConfirm: true
    })
  }, [showModal])

  return (
    <ModalContext.Provider value={{
      showModal,
      hideModal,
      showSuccess,
      showError,
      showWarning,
      showInfo,
      showConfirm
    }}>
      {children}
      <Modal
        isOpen={modal.isOpen}
        onClose={hideModal}
        title={modal.title}
        message={modal.message}
        type={modal.type}
        confirmText={modal.confirmText}
        cancelText={modal.cancelText}
        onConfirm={modal.onConfirm}
        onCancel={modal.onCancel}
        showCancel={modal.showCancel}
        showConfirm={modal.showConfirm}
      />
    </ModalContext.Provider>
  )
}
