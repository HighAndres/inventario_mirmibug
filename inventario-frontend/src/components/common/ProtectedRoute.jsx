import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'

/**
 * Protege rutas: redirige al login si no hay sesión.
 * Opcionalmente puede requerir un permiso específico.
 */
export default function ProtectedRoute({ children, permission }) {
  const { isAuthenticated, can } = useAuthStore()

  if (!isAuthenticated()) return <Navigate to="/login" replace />

  if (permission && !can(permission)) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-400">
        <p className="text-lg font-semibold text-gray-600">Acceso restringido</p>
        <p className="text-sm mt-1">No tienes permisos para ver esta sección.</p>
      </div>
    )
  }

  return children
}
