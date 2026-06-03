import { AlertTriangle } from 'lucide-react'
import Modal from './Modal'

export default function ConfirmDialog({
  isOpen, onClose, onConfirm, title, message, loading,
  confirmLabel, confirmClass,
}) {
  const btnClass = confirmClass ?? 'btn-danger'
  const label    = confirmLabel ?? 'Eliminar'

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="" size="sm">
      <div className="text-center py-2">
        <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle size={24} className="text-red-500" />
        </div>
        <h3 className="text-base font-semibold text-gray-800 mb-2">{title}</h3>
        <p className="text-sm text-gray-500 mb-6">{message}</p>
        <div className="flex gap-3 justify-center">
          <button onClick={onClose} className="btn-secondary px-6">Cancelar</button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`${btnClass} px-6 disabled:opacity-60`}
          >
            {loading ? 'Procesando...' : label}
          </button>
        </div>
      </div>
    </Modal>
  )
}
