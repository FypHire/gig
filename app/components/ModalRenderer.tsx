'use client'

import { useModalStore } from '../stores/modalStore'
import Modal from './Modal'

export default function ModalRenderer() {
  const { modal, hideModal } = useModalStore()

  return (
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
  )
}
