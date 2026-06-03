import { Plus } from 'lucide-react'

export default function Categorias() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-800">Categorías</h2>
          <p className="text-xs text-gray-500 mt-0.5">Organiza tus productos por categorías</p>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <Plus size={15} />
          Nueva Categoría
        </button>
      </div>
      <div className="card p-5">
        <div className="text-center py-12 text-gray-400">
          <p className="text-sm">Módulo en desarrollo</p>
        </div>
      </div>
    </div>
  )
}
