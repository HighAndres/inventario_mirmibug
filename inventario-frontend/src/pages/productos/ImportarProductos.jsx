import { useState, useRef } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import {
  Upload, FileSpreadsheet, Download, CheckCircle2,
  XCircle, AlertTriangle, ChevronRight, Loader2, ArrowLeft
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import api from '@/services/api'
import { useWarehouses } from '@/hooks/useWarehouses'
import { parseExcelFile, downloadTemplate } from '@/utils/parseExcel'

const STEPS = ['Cargar archivo', 'Previsualizar', 'Confirmar']

export default function ImportarProductos() {
  const navigate  = useNavigate()
  const fileRef   = useRef(null)

  const [step, setStep]           = useState(0)
  const [file, setFile]           = useState(null)
  const [preview, setPreview]     = useState(null)
  const [warehouseId, setWarehouseId] = useState('')
  const [result, setResult]       = useState(null)
  const [parsing, setParsing]     = useState(false)
  const [dragOver, setDragOver]   = useState(false)

  const { data: warehouses = [] } = useWarehouses()

  // Plantilla columns
  const { data: templateData } = useQuery({
    queryKey: ['import-template'],
    queryFn: () => api.get('/v1/import/template').then(r => r.data),
  })

  // Preview mutation
  const previewMutation = useMutation({
    mutationFn: (rows) => api.post('/v1/import/preview', { rows }).then(r => r.data),
    onSuccess: (data) => { setPreview(data); setStep(1) },
  })

  // Import mutation
  const importMutation = useMutation({
    mutationFn: (payload) => api.post('/v1/import/confirm', payload).then(r => r.data),
    onSuccess: (data) => { setResult(data); setStep(2) },
  })

  const handleFile = async (f) => {
    if (!f) return
    const ext = f.name.split('.').pop().toLowerCase()
    if (!['xlsx', 'xls', 'csv'].includes(ext)) {
      alert('Solo se aceptan archivos .xlsx, .xls o .csv')
      return
    }
    setFile(f)
    setParsing(true)
    try {
      const rows = await parseExcelFile(f)
      // Normalizar claves a minúsculas sin espacios
      const normalized = rows.map(row => {
        const out = {}
        Object.keys(row).forEach(k => {
          const clean = k.toLowerCase().trim()
            .replace(/ \*/g, '')
            .replace(/ /g, '_')
            .replace('código_barras', 'barcode')
            .replace('precio_costo', 'cost_price')
            .replace('precio_venta', 'sale_price')
            .replace('unidad', 'unit')
            .replace('stock_mínimo', 'min_stock')
            .replace('stock_inicial', 'stock')
            .replace('descripción', 'description')
            .replace('categoría', 'category')
            .replace('nombre', 'name')
          out[clean] = row[k]
        })
        return out
      })
      await previewMutation.mutateAsync(normalized)
    } catch (err) {
      alert(err.message)
    } finally {
      setParsing(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    handleFile(e.dataTransfer.files[0])
  }

  const handleConfirm = () => {
    const validRows = preview.rows.filter(r => r.valid)
    importMutation.mutate({ rows: validRows, warehouse_id: warehouseId || null })
  }

  const reset = () => {
    setStep(0); setFile(null); setPreview(null); setResult(null)
    setWarehouseId(''); previewMutation.reset(); importMutation.reset()
  }

  return (
    <div className="space-y-5 max-w-4xl">

      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/productos')} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h2 className="text-base font-semibold text-gray-800">Importar Productos</h2>
          <p className="text-xs text-gray-500 mt-0.5">Carga masiva desde Excel o CSV</p>
        </div>
      </div>

      {/* Stepper */}
      <div className="flex items-center gap-2">
        {STEPS.map((label, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${
              i < step ? 'bg-green-100 text-green-700' :
              i === step ? 'bg-brand-600 text-white' :
              'bg-gray-100 text-gray-500'
            }`}>
              {i < step ? <CheckCircle2 size={13} /> : <span>{i + 1}</span>}
              {label}
            </div>
            {i < STEPS.length - 1 && <ChevronRight size={14} className="text-gray-300" />}
          </div>
        ))}
      </div>

      {/* ── PASO 0: Cargar archivo ── */}
      {step === 0 && (
        <div className="space-y-4">
          {/* Plantilla */}
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">1. Descarga la plantilla</h3>
            <p className="text-xs text-gray-500 mb-4">
              Usa esta plantilla para preparar tus datos. Las columnas marcadas con * son obligatorias.
            </p>
            <div className="overflow-x-auto mb-4">
              <table className="text-xs border-collapse w-full">
                <thead>
                  <tr>
                    {(templateData?.columns ?? []).map(c => (
                      <th key={c.key} className={`px-3 py-2 border border-gray-200 text-left font-semibold whitespace-nowrap ${c.required ? 'bg-brand-50 text-brand-700' : 'bg-gray-50 text-gray-600'}`}>
                        {c.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    {(templateData?.columns ?? []).map(c => (
                      <td key={c.key} className="px-3 py-2 border border-gray-100 text-gray-500 italic whitespace-nowrap">{c.example}</td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
            <button
              onClick={() => templateData && downloadTemplate(templateData.columns)}
              disabled={!templateData}
              className="btn-secondary flex items-center gap-2"
            >
              <Download size={14} />
              Descargar plantilla .xlsx
            </button>
          </div>

          {/* Upload */}
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">2. Sube tu archivo</h3>
            <div
              onDragOver={e => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors ${
                dragOver ? 'border-brand-400 bg-brand-50' : 'border-gray-200 hover:border-brand-300 hover:bg-gray-50'
              }`}
            >
              <input ref={fileRef} type="file" className="hidden" accept=".xlsx,.xls,.csv" onChange={e => handleFile(e.target.files[0])} />
              {parsing ? (
                <div className="flex flex-col items-center gap-3">
                  <Loader2 size={32} className="text-brand-500 animate-spin" />
                  <p className="text-sm text-gray-600">Procesando archivo...</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <FileSpreadsheet size={36} className="text-gray-300" />
                  <div>
                    <p className="text-sm font-medium text-gray-700">Arrastra tu archivo aquí</p>
                    <p className="text-xs text-gray-400 mt-1">o haz clic para seleccionar — .xlsx, .xls, .csv</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── PASO 1: Previsualizar ── */}
      {step === 1 && preview && (
        <div className="space-y-4">
          {/* Resumen */}
          <div className="grid grid-cols-3 gap-3">
            <div className="card p-4 text-center">
              <p className="text-2xl font-bold text-gray-800">{preview.summary.total}</p>
              <p className="text-xs text-gray-500 mt-0.5">Filas detectadas</p>
            </div>
            <div className="card p-4 text-center border-green-200">
              <p className="text-2xl font-bold text-green-600">{preview.summary.valid}</p>
              <p className="text-xs text-gray-500 mt-0.5">Válidas para importar</p>
            </div>
            <div className={`card p-4 text-center ${preview.summary.invalid > 0 ? 'border-red-200' : ''}`}>
              <p className={`text-2xl font-bold ${preview.summary.invalid > 0 ? 'text-red-600' : 'text-gray-400'}`}>{preview.summary.invalid}</p>
              <p className="text-xs text-gray-500 mt-0.5">Con errores</p>
            </div>
          </div>

          {/* Almacén para stock inicial */}
          <div className="card p-4">
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Almacén para stock inicial (opcional)
            </label>
            <select className="input-field max-w-xs" value={warehouseId} onChange={e => setWarehouseId(e.target.value)}>
              <option value="">Sin stock inicial</option>
              {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
            <p className="text-xs text-gray-400 mt-1">Si seleccionas un almacén, el campo "Stock Inicial" se aplicará ahí.</p>
          </div>

          {/* Tabla de preview */}
          <div className="card overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <p className="text-sm font-semibold text-gray-700">Vista previa de datos</p>
              <div className="flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1 text-green-600"><CheckCircle2 size={12} /> Válido</span>
                <span className="flex items-center gap-1 text-red-500"><XCircle size={12} /> Error</span>
              </div>
            </div>
            <div className="overflow-x-auto max-h-96">
              <table className="w-full text-xs">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="py-2 px-3 text-left font-medium text-gray-500">Fila</th>
                    <th className="py-2 px-3 text-left font-medium text-gray-500">Estado</th>
                    <th className="py-2 px-3 text-left font-medium text-gray-500">Nombre</th>
                    <th className="py-2 px-3 text-left font-medium text-gray-500">SKU</th>
                    <th className="py-2 px-3 text-left font-medium text-gray-500">Categoría</th>
                    <th className="py-2 px-3 text-right font-medium text-gray-500">Costo</th>
                    <th className="py-2 px-3 text-right font-medium text-gray-500">Stock</th>
                    <th className="py-2 px-3 text-left font-medium text-gray-500">Errores</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {preview.rows.map((row, i) => (
                    <tr key={i} className={row.valid ? 'hover:bg-green-50/30' : 'bg-red-50/40'}>
                      <td className="py-2 px-3 text-gray-400">{row.row}</td>
                      <td className="py-2 px-3">
                        {row.valid
                          ? <CheckCircle2 size={14} className="text-green-500" />
                          : <XCircle size={14} className="text-red-500" />
                        }
                      </td>
                      <td className="py-2 px-3 font-medium text-gray-700 max-w-[160px] truncate">{row.name}</td>
                      <td className="py-2 px-3 font-mono text-gray-600">{row.sku}</td>
                      <td className="py-2 px-3 text-gray-600">{row.category}</td>
                      <td className="py-2 px-3 text-right text-gray-600">{row.cost_price > 0 ? `$${row.cost_price}` : '—'}</td>
                      <td className="py-2 px-3 text-right text-gray-600">{row.stock > 0 ? row.stock : '—'}</td>
                      <td className="py-2 px-3 text-red-600">{row.errors?.join(', ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Acciones */}
          <div className="flex gap-3 justify-between">
            <button onClick={reset} className="btn-secondary flex items-center gap-2">
              <ArrowLeft size={14} /> Volver a cargar
            </button>
            <button
              onClick={handleConfirm}
              disabled={preview.summary.valid === 0 || importMutation.isPending}
              className="btn-primary flex items-center gap-2 disabled:opacity-60"
            >
              {importMutation.isPending && <Loader2 size={14} className="animate-spin" />}
              Importar {preview.summary.valid} producto{preview.summary.valid !== 1 ? 's' : ''}
            </button>
          </div>
        </div>
      )}

      {/* ── PASO 2: Resultado ── */}
      {step === 2 && result && (
        <div className="card p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 size={32} className="text-green-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">¡Importación completada!</h3>
          <p className="text-gray-600 mb-6">{result.message}</p>

          {result.errors?.length > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-left mb-6">
              <p className="text-xs font-semibold text-yellow-800 mb-2 flex items-center gap-2">
                <AlertTriangle size={14} /> Algunas filas no se importaron:
              </p>
              {result.errors.map((e, i) => (
                <p key={i} className="text-xs text-yellow-700">{e}</p>
              ))}
            </div>
          )}

          <div className="flex gap-3 justify-center">
            <button onClick={reset} className="btn-secondary">Nueva importación</button>
            <button onClick={() => navigate('/productos')} className="btn-primary">Ver productos</button>
          </div>
        </div>
      )}
    </div>
  )
}
