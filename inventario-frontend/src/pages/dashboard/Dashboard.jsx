import { useQuery } from '@tanstack/react-query'
import { Package, AlertTriangle, TrendingUp, DollarSign, Activity } from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts'
import api from '@/services/api'

const fmtCurrency = (n) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n ?? 0)

const Bone = ({ w = 'w-full', h = 'h-4' }) => (
  <div className={`${w} ${h} bg-gray-200 rounded animate-pulse`} />
)

export default function Dashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => api.get('/v1/dashboard').then(r => r.data),
    refetchInterval: 1000 * 60 * 5,
  })

  const stats = [
    { label: 'Total Productos',   value: data?.total_products,       icon: Package,      color: 'bg-indigo-50 text-indigo-600'  },
    { label: 'Bajo Mínimo',       value: data?.low_stock_count,       icon: AlertTriangle,color: 'bg-yellow-50 text-yellow-600' },
    { label: 'Valor Inventario',  value: data?.inventory_value,       icon: DollarSign,   color: 'bg-green-50 text-green-600',  isCurrency: true },
    { label: 'Movimientos (mes)', value: data?.movements_this_month,  icon: Activity,     color: 'bg-blue-50 text-blue-600'     },
  ]

  const chartData = (data?.movimientos_meses ?? []).map(m => ({
    ...m,
    mes: m.mes?.length === 7
      ? new Date(m.mes + '-01').toLocaleString('es', { month: 'short' })
      : m.mes,
  }))

  return (
    <div className="space-y-6">

      {/* ── KPI Cards ──────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon
          return (
            <div key={s.label} className="card p-5">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0 mr-3">
                  <p className="text-xs text-gray-500 mb-1">{s.label}</p>
                  {isLoading
                    ? <Bone w="w-24" h="h-8" />
                    : <p className="text-2xl font-bold text-gray-800 truncate">
                        {s.isCurrency
                          ? fmtCurrency(s.value)
                          : Number(s.value ?? 0).toLocaleString()}
                      </p>
                  }
                </div>
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${s.color}`}>
                  <Icon size={20} />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* ── Gráfica + Stock crítico ─────────────────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">

        <div className="card p-5 xl:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-700">Movimientos últimos 6 meses</h2>
            <TrendingUp size={16} className="text-gray-400" />
          </div>
          {isLoading ? (
            <div className="h-[220px] bg-gray-100 rounded animate-pulse" />
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="gradEntradas" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradSalidas" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#f43f5e" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="mes" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
                <Area type="monotone" dataKey="entradas" stroke="#6366f1" strokeWidth={2} fill="url(#gradEntradas)" name="Entradas" />
                <Area type="monotone" dataKey="salidas"  stroke="#f43f5e" strokeWidth={2} fill="url(#gradSalidas)"  name="Salidas" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Stock crítico */}
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
            <AlertTriangle size={14} className="text-yellow-500" />
            Stock Crítico
          </h2>
          <div className="space-y-3">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="flex-1 space-y-1">
                    <Bone w="w-3/4" h="h-3" />
                    <Bone w="w-1/2" h="h-3" />
                  </div>
                  <Bone w="w-10" h="h-8" />
                </div>
              ))
            ) : (data?.low_stock_products ?? []).length === 0 ? (
              <p className="text-xs text-center text-gray-400 py-4">Sin alertas activas ✓</p>
            ) : (
              (data.low_stock_products).map((p) => (
                <div key={p.id} className="flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-700 truncate">{p.name}</p>
                    <p className="text-xs text-gray-400 truncate">{p.sku} · {p.warehouse_name}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold text-red-600">{p.stock_actual}</p>
                    <p className="text-xs text-gray-400">mín {p.stock_min}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* ── Movimientos recientes ──────────────────────────────────────────── */}
      <div className="card p-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Movimientos Recientes</h2>
        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => <Bone key={i} h="h-8" />)}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-left text-gray-400 border-b border-gray-100">
                  <th className="pb-2 font-medium">Producto</th>
                  <th className="pb-2 font-medium">Tipo</th>
                  <th className="pb-2 font-medium text-right">Cantidad</th>
                  <th className="pb-2 font-medium">Usuario</th>
                  <th className="pb-2 font-medium text-right">Fecha</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {(data?.recent_movements ?? []).length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-gray-400">Sin movimientos registrados</td>
                  </tr>
                ) : (
                  (data.recent_movements).map((m) => (
                    <tr key={m.id} className="text-gray-600">
                      <td className="py-2 font-medium text-gray-800">{m.product_name}</td>
                      <td className="py-2">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full font-medium ${
                          m.type === 'entrada'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {m.type}
                        </span>
                      </td>
                      <td className="py-2 text-right font-semibold">{Number(m.quantity).toLocaleString()}</td>
                      <td className="py-2 text-gray-400">{m.user_name}</td>
                      <td className="py-2 text-right text-gray-400">{m.created_at}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  )
}
