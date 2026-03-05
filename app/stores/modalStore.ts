import { create } from 'zustand'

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

interface ModalStoreState {
  modal: ModalState
  showModal: (modal: Omit<ModalState, 'isOpen'>) => void
  hideModal: () => void
  showSuccess: (message: string, title?: string) => void
  showError: (message: string, title?: string) => void
  showWarning: (message: string, title?: string) => void
  showInfo: (message: string, title?: string) => void
  showConfirm: (message: string, onConfirm: () => void, title?: string) => void
}

const defaultModal: ModalState = {
  isOpen: false,
  title: '',
  message: '',
  type: 'info',
}

export const useModalStore = create<ModalStoreState>((set, get) => ({
  modal: defaultModal,

  showModal: (modalData) =>
    set({ modal: { ...modalData, isOpen: true } }),

  hideModal: () =>
    set((state) => ({ modal: { ...state.modal, isOpen: false } })),

  showSuccess: (message, title = 'Success') =>
    get().showModal({ title, message, type: 'success', confirmText: 'OK' }),

  showError: (message, title = 'Error') =>
    get().showModal({ title, message, type: 'error', confirmText: 'OK' }),

  showWarning: (message, title = 'Warning') =>
    get().showModal({ title, message, type: 'warning', confirmText: 'OK' }),

  showInfo: (message, title = 'Information') =>
    get().showModal({ title, message, type: 'info', confirmText: 'OK' }),

  showConfirm: (message, onConfirm, title = 'Confirm') =>
    get().showModal({
      title,
      message,
      type: 'warning',
      confirmText: 'Yes',
      cancelText: 'No',
      onConfirm,
      showCancel: true,
      showConfirm: true,
    }),
}))
