const config = {
  entrada:       { label: 'Entrada',       cls: 'bg-green-100 text-green-800' },
  salida:        { label: 'Salida',        cls: 'bg-red-100 text-red-800' },
  transferencia: { label: 'Transferencia', cls: 'bg-blue-100 text-blue-800' },
  ajuste:        { label: 'Ajuste',        cls: 'bg-yellow-100 text-yellow-800' },
  devolucion:    { label: 'Devolución',    cls: 'bg-purple-100 text-purple-800' },
}

export default function MovementBadge({ type }) {
  const { label, cls } = config[type] ?? { label: type, cls: 'bg-gray-100 text-gray-700' }
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${cls}`}>
      {label}
    </span>
  )
}
