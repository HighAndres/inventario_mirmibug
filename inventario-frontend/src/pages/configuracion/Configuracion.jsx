import { useState, useEffect, useRef } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import {
  Bell, Mail, Send, CheckCircle2, AlertTriangle,
  Package, Loader2, Palette, RotateCcw, Check,
  Building2, Upload, X
} from 'lucide-react'
import api from '@/services/api'

/* ════════════════════════════════════════════════════
   COLOR UTILITIES
════════════════════════════════════════════════════ */
function hexToHsl(hex) {
  let r = parseInt(hex.slice(1, 3), 16) / 255
  let g = parseInt(hex.slice(3, 5), 16) / 255
  let b = parseInt(hex.slice(5, 7), 16) / 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  let h, s, l = (max + min) / 2
  if (max === min) { h = s = 0 } else {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break
      case g: h = ((b - r) / d + 2) / 6; break
      case b: h = ((r - g) / d + 4) / 6; break
    }
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)]
}

function hslToHex(h, s, l) {
  s /= 100; l /= 100
  const a = s * Math.min(l, 1 - l)
  const f = n => {
    const k = (n + h / 30) % 12
    const c = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1)
    return Math.round(255 * c).toString(16).padStart(2, '0')
  }
  return `#${f(0)}${f(8)}${f(4)}`
}

export function generatePalette(baseHex) {
  try {
    const [h, s] = hexToHsl(baseHex)
    const sat = Math.min(s + 5, 90)
    return {
      50:  hslToHex(h, Math.max(sat - 30, 20), 97),
      100: hslToHex(h, Math.max(sat - 20, 25), 94),
      200: hslToHex(h, Math.max(sat - 10, 35), 87),
      300: hslToHex(h, sat, 76),
      400: hslToHex(h, sat, 63),
      500: hslToHex(h, sat, 52),
      600: hslToHex(h, Math.min(sat + 5, 95), 43),
      700: hslToHex(h, Math.min(sat + 8, 95), 35),
      800: hslToHex(h, Math.min(sat + 8, 95), 28),
      900: hslToHex(h, Math.min(sat + 8, 95), 22),
    }
  } catch { return null }
}

function applyThemeToDom({ palette, sidebarBg, sidebarActive }) {
  const root = document.documentElement
  if (palette) {
    for (const [k, v] of Object.entries(palette)) {
      root.style.setProperty(`--color-brand-${k}`, v)
    }
    if (!sidebarActive) root.style.setProperty('--sidebar-active', palette[600])
  }
  if (sidebarBg)     root.style.setProperty('--sidebar-bg', sidebarBg)
  if (sidebarActive) root.style.setProperty('--sidebar-active', sidebarActive)
}

/* ════════════════════════════════════════════════════
   STORAGE HELPERS  (exportadas para main.jsx)
════════════════════════════════════════════════════ */
const THEME_KEY   = 'mirmi_theme'
const PROFILE_KEY = 'mirmi_profile'

export function loadSavedTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved) {
      const c = JSON.parse(saved)
      applyThemeToDom({ palette: generatePalette(c.brandColor), sidebarBg: c.sidebarBg, sidebarActive: c.sidebarActive })
    }
  } catch { /* ignore */ }
}

export function getClientProfile() {
  try {
    return JSON.parse(localStorage.getItem(PROFILE_KEY) ?? '{}')
  } catch { return {} }
}

/* ════════════════════════════════════════════════════
   PRESET THEMES
════════════════════════════════════════════════════ */
const PRESETS = [
  { name: 'Mirmibug',  brandColor: '#4f46e5', sidebarBg: '#1e1b4b', sidebarActive: '#4f46e5' },
  { name: 'Azul',      brandColor: '#2563eb', sidebarBg: '#1e3a5f', sidebarActive: '#2563eb' },
  { name: 'Esmeralda', brandColor: '#059669', sidebarBg: '#064e3b', sidebarActive: '#059669' },
  { name: 'Ámbar',     brandColor: '#d97706', sidebarBg: '#1c1a10', sidebarActive: '#d97706' },
  { name: 'Rosa',      brandColor: '#db2777', sidebarBg: '#3b0764', sidebarActive: '#db2777' },
  { name: 'Pizarra',   brandColor: '#475569', sidebarBg: '#0f172a', sidebarActive: '#475569' },
]

const DEFAULT_THEME = {
  brandColor:    '#4f46e5',
  sidebarBg:     '#1e1b4b',
  sidebarActive: '#4f46e5',
}

/* ════════════════════════════════════════════════════
   INDUSTRIAS  (vocabulario / ícono referencial)
════════════════════════════════════════════════════ */
const INDUSTRIES = [
  { value: 'general',       label: 'General / Genérico',         example: 'Productos, almacenes, movimientos' },
  { value: 'retail',        label: 'Comercio / Retail',          example: 'Artículos, tiendas, ventas' },
  { value: 'pharma',        label: 'Farmacia / Salud',           example: 'Medicamentos, lotes, fechas de caducidad' },
  { value: 'food',          label: 'Alimentos / Restaurante',    example: 'Insumos, cocina, recetas' },
  { value: 'manufacturing', label: 'Manufactura / Producción',   example: 'Materias primas, componentes, líneas' },
  { value: 'logistics',     label: 'Logística / Distribución',   example: 'Paquetes, rutas, bodegas' },
  { value: 'construction',  label: 'Construcción / Materiales',  example: 'Materiales, obras, herramientas' },
  { value: 'tech',          label: 'Tecnología / Equipos',       example: 'Dispositivos, series, garantías' },
]

const CURRENCIES = ['MXN', 'USD', 'EUR', 'COP', 'PEN', 'ARS', 'CLP', 'BRL', 'GTQ', 'HNL']

/* ════════════════════════════════════════════════════
   MAIN COMPONENT
════════════════════════════════════════════════════ */
export default function Configuracion() {
  const [activeTab, setActiveTab] = useState('profile')
  const [sendResult, setSendResult] = useState(null)
  const [saved, setSaved]           = useState(false)

  /* ── Perfil del cliente ── */
  const [profile, setProfile] = useState(() => ({
    clientName:    '',
    clientLogo:    '',   // base64
    industry:      'general',
    currency:      'MXN',
    country:       'México',
    ...getClientProfile(),
  }))
  const logoInputRef = useRef()

  const setP = (k, v) => setProfile(p => ({ ...p, [k]: v }))

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => setP('clientLogo', ev.target.result)
    reader.readAsDataURL(file)
  }

  const saveProfile = () => {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
    // Forzar re-render del sidebar (evento custom)
    window.dispatchEvent(new Event('mirmi_profile_updated'))
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  /* ── Apariencia ── */
  const [theme, setTheme] = useState(() => {
    try {
      return { ...DEFAULT_THEME, ...JSON.parse(localStorage.getItem(THEME_KEY) ?? '{}') }
    } catch { return DEFAULT_THEME }
  })
  const setT = (k, v) => setTheme(t => ({ ...t, [k]: v }))

  useEffect(() => {
    const palette = generatePalette(theme.brandColor)
    if (palette) applyThemeToDom({ palette, sidebarBg: theme.sidebarBg, sidebarActive: theme.sidebarActive })
  }, [theme.brandColor, theme.sidebarBg, theme.sidebarActive])

  const saveTheme = () => {
    localStorage.setItem(THEME_KEY, JSON.stringify(theme))
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  const resetTheme = () => {
    setTheme(DEFAULT_THEME)
    localStorage.setItem(THEME_KEY, JSON.stringify(DEFAULT_THEME))
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  const applyPreset = (p) => setTheme(t => ({ ...t, brandColor: p.brandColor, sidebarBg: p.sidebarBg, sidebarActive: p.sidebarActive }))
  const palette = generatePalette(theme.brandColor) ?? {}

  /* ── Alertas ── */
  const { data: criticalProducts = [], isLoading: loadingCritical } = useQuery({
    queryKey: ['alerts-critical'],
    queryFn: () => api.get('/v1/alerts/critical').then(r => r.data),
    refetchInterval: 1000 * 60 * 5,
  })
  const sendAlertMutation = useMutation({
    mutationFn: () => api.post('/v1/alerts/send-now'),
    onSuccess: (res) => setSendResult({ ok: true,  msg: res.data.output }),
    onError:   (err) => setSendResult({ ok: false, msg: err.response?.data?.message ?? 'Error al enviar' }),
  })

  /* ── Tabs ── */
  const TABS = [
    { id: 'profile',    label: 'Perfil del cliente', icon: Building2 },
    { id: 'appearance', label: 'Apariencia',          icon: Palette },
    { id: 'alerts',     label: 'Alertas de Stock',    icon: Bell },
  ]

  const industryInfo = INDUSTRIES.find(i => i.value === profile.industry)

  return (
    <div className="space-y-4 max-w-3xl">
      <div>
        <h2 className="text-base font-semibold text-gray-800">Configuración</h2>
        <p className="text-xs text-gray-500 mt-0.5">Personaliza el sistema para cada cliente</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit flex-wrap">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => { setActiveTab(id); setSaved(false) }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === id ? 'bg-white text-brand-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {/* ══════════════════════
          PERFIL DEL CLIENTE
      ══════════════════════ */}
      {activeTab === 'profile' && (
        <div className="space-y-4">

          {/* Datos del cliente */}
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Building2 size={15} className="text-brand-600" />
              <h3 className="text-sm font-semibold text-gray-700">Datos del cliente</h3>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-xs font-medium text-gray-600 mb-1">Nombre de la empresa / sistema</label>
                <input
                  className="input-field"
                  value={profile.clientName}
                  onChange={e => setP('clientName', e.target.value)}
                  placeholder="Ej: Distribuidora López, Farmacia San Rafael..."
                />
                <p className="text-xs text-gray-400 mt-1">Se muestra en el sidebar reemplazando "Mirmi Inventario"</p>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">País</label>
                <input
                  className="input-field"
                  value={profile.country}
                  onChange={e => setP('country', e.target.value)}
                  placeholder="México"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Moneda por defecto</label>
                <select
                  className="input-field"
                  value={profile.currency}
                  onChange={e => setP('currency', e.target.value)}
                >
                  {CURRENCIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Logo */}
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Upload size={15} className="text-brand-600" />
              <h3 className="text-sm font-semibold text-gray-700">Logo del cliente</h3>
            </div>

            <div className="flex items-center gap-4">
              {/* Preview */}
              <div className="w-20 h-20 rounded-xl border-2 border-dashed border-gray-200 flex items-center justify-center flex-shrink-0 overflow-hidden bg-gray-50">
                {profile.clientLogo
                  ? <img src={profile.clientLogo} alt="Logo" className="w-full h-full object-contain p-1" />
                  : <Building2 size={28} className="text-gray-300" />
                }
              </div>

              <div className="space-y-2">
                <input ref={logoInputRef} type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                <button
                  onClick={() => logoInputRef.current?.click()}
                  className="btn-secondary text-sm flex items-center gap-2"
                >
                  <Upload size={14} /> Subir logo
                </button>
                {profile.clientLogo && (
                  <button onClick={() => setP('clientLogo', '')} className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700">
                    <X size={12} /> Quitar logo
                  </button>
                )}
                <p className="text-xs text-gray-400">PNG, JPG o SVG. Se guarda localmente en el navegador.</p>
              </div>
            </div>
          </div>

          {/* Tipo de operación */}
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-1">
              <Package size={15} className="text-brand-600" />
              <h3 className="text-sm font-semibold text-gray-700">Tipo de operación</h3>
            </div>
            <p className="text-xs text-gray-400 mb-4">
              Define el giro del negocio. Sirve como referencia para configurar categorías y atributos personalizados.
            </p>

            <div className="grid grid-cols-2 gap-2">
              {INDUSTRIES.map(ind => (
                <button
                  key={ind.value}
                  onClick={() => setP('industry', ind.value)}
                  className={`text-left p-3 rounded-xl border-2 transition-all ${
                    profile.industry === ind.value
                      ? 'border-brand-500 bg-brand-50'
                      : 'border-gray-100 hover:border-gray-200 bg-white'
                  }`}
                >
                  <p className={`text-xs font-semibold ${profile.industry === ind.value ? 'text-brand-700' : 'text-gray-700'}`}>
                    {ind.label}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5 leading-snug">{ind.example}</p>
                </button>
              ))}
            </div>

            {industryInfo && (
              <div className="mt-3 p-3 bg-brand-50 border border-brand-100 rounded-xl text-xs text-brand-700">
                <span className="font-semibold">Ejemplos de uso:</span> {industryInfo.example}
              </div>
            )}
          </div>

          {/* Mirmibug attribution notice */}
          <div className="flex items-start gap-3 p-4 rounded-xl bg-gray-50 border border-gray-100">
            <div className="w-6 h-6 rounded-md bg-brand-500 flex items-center justify-center flex-shrink-0 mt-0.5">
              <Package size={12} className="text-white" />
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-700">Marca Mirmibug</p>
              <p className="text-xs text-gray-500 mt-0.5">
                El software siempre muestra "by Mirmibug" como atribución del producto. El nombre y logo del cliente se muestran como identidad principal en el sidebar.
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <button onClick={saveProfile} className="btn-primary flex items-center gap-2">
              {saved ? <><Check size={15} /> Guardado</> : 'Guardar perfil'}
            </button>
          </div>
        </div>
      )}

      {/* ══════════════════════
          APARIENCIA
      ══════════════════════ */}
      {activeTab === 'appearance' && (
        <div className="space-y-4">

          {/* Presets */}
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Palette size={15} className="text-brand-600" />
              <h3 className="text-sm font-semibold text-gray-700">Temas predefinidos</h3>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              {PRESETS.map(p => (
                <button key={p.name} onClick={() => applyPreset(p)} className="flex flex-col items-center gap-2 group">
                  <div
                    className="w-full h-10 rounded-xl border-2 transition-all group-hover:scale-105"
                    style={{
                      background: `linear-gradient(135deg, ${p.sidebarBg} 50%, ${p.brandColor} 50%)`,
                      borderColor: theme.brandColor === p.brandColor ? p.brandColor : 'transparent',
                    }}
                  />
                  <span className="text-xs text-gray-500">{p.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Color personalizado */}
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-4">Color personalizado</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { label: 'Color de marca',         key: 'brandColor' },
                { label: 'Fondo del sidebar',       key: 'sidebarBg' },
                { label: 'Color activo sidebar',    key: 'sidebarActive' },
              ].map(({ label, key }) => (
                <div key={key}>
                  <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="color"
                      className="h-9 w-12 rounded-lg border border-gray-200 cursor-pointer p-0.5"
                      value={theme[key]}
                      onChange={e => setT(key, e.target.value)}
                    />
                    <input
                      className="input-field flex-1 font-mono text-xs uppercase"
                      value={theme[key]}
                      onChange={e => { if (/^#[0-9a-fA-F]{0,6}$/.test(e.target.value)) setT(key, e.target.value) }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Palette strip */}
            <div className="mt-4">
              <p className="text-xs font-medium text-gray-600 mb-2">Paleta generada automáticamente</p>
              <div className="flex rounded-xl overflow-hidden h-8">
                {[50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map(shade => (
                  <div key={shade} className="flex-1 h-full" style={{ backgroundColor: palette[shade] ?? '#eee' }} title={`brand-${shade}: ${palette[shade]}`} />
                ))}
              </div>
              <div className="flex mt-1">
                {[50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map(shade => (
                  <div key={shade} className="flex-1 text-center">
                    <span className="text-gray-400" style={{ fontSize: '9px' }}>{shade}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Preview */}
          <div className="card p-5">
            <p className="text-xs font-medium text-gray-600 mb-3">Vista previa del sidebar</p>
            <div className="rounded-xl overflow-hidden border border-gray-200 flex h-36">
              <div className="w-32 flex-shrink-0 flex flex-col justify-between p-2" style={{ backgroundColor: theme.sidebarBg }}>
                {/* Client header */}
                <div>
                  <div className="flex items-center gap-2 px-1 pb-2 mb-2 border-b border-white/10">
                    <div className="w-6 h-6 rounded-md bg-white/20 flex-shrink-0 flex items-center justify-center">
                      {profile.clientLogo
                        ? <img src={profile.clientLogo} className="w-5 h-5 object-contain rounded" />
                        : <Building2 size={12} className="text-white/70" />
                      }
                    </div>
                    <div className="min-w-0">
                      <p className="text-white text-xs font-semibold truncate leading-tight">
                        {profile.clientName || 'Mi Empresa'}
                      </p>
                      <p className="text-white/40 leading-tight" style={{ fontSize: '9px' }}>by Mirmibug</p>
                    </div>
                  </div>
                  {/* Nav items */}
                  <div className="space-y-0.5">
                    <div className="h-5 rounded-md px-2 flex items-center" style={{ backgroundColor: theme.sidebarActive }}>
                      <div className="w-10 h-1.5 rounded-full bg-white/70" />
                    </div>
                    {[1,2,3].map(i => (
                      <div key={i} className="h-5 rounded-md px-2 flex items-center">
                        <div className="w-8 h-1.5 rounded-full bg-white/25" />
                      </div>
                    ))}
                  </div>
                </div>
                {/* Footer */}
                <div className="flex items-center gap-1 px-1">
                  <div className="w-4 h-4 rounded-full bg-white/20" />
                  <div className="h-1.5 rounded-full flex-1 bg-white/15" />
                </div>
              </div>
              {/* Content area */}
              <div className="flex-1 bg-gray-50 p-3 space-y-2">
                <div className="flex justify-between items-center">
                  <div className="w-20 h-2 bg-gray-300 rounded" />
                  <div className="h-6 w-16 rounded-lg text-white text-xs flex items-center justify-center font-medium" style={{ backgroundColor: palette[600] ?? theme.brandColor }}>
                    Botón
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[1,2,3].map(i => (
                    <div key={i} className="bg-white rounded-lg h-12 border border-gray-100 p-2 space-y-1">
                      <div className="h-1.5 rounded-full" style={{ backgroundColor: palette[200] ?? '#e0e7ff' }} />
                      <div className="h-1.5 rounded-full w-2/3" style={{ backgroundColor: palette[100] ?? '#eef2ff' }} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={saveTheme} className="btn-primary flex items-center gap-2">
              {saved ? <><Check size={15} /> Guardado</> : 'Guardar apariencia'}
            </button>
            <button onClick={resetTheme} className="btn-secondary flex items-center gap-2">
              <RotateCcw size={14} /> Restaurar predeterminado
            </button>
          </div>
          <p className="text-xs text-gray-400">
            Los cambios se aplican en tiempo real y se persisten en el navegador.
            Para definir el tema por defecto en producción, edita <code className="bg-gray-100 px-1 rounded">src/styles/theme.css</code>
          </p>
        </div>
      )}

      {/* ══════════════════════
          ALERTAS DE STOCK
      ══════════════════════ */}
      {activeTab === 'alerts' && (
        <div className="space-y-4">
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold text-gray-700">Productos en stock crítico ahora</h3>
                <p className="text-xs text-gray-400 mt-0.5">Stock actual ≤ stock mínimo configurado</p>
              </div>
              {criticalProducts.length > 0 && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                  <AlertTriangle size={12} />
                  {criticalProducts.length} crítico{criticalProducts.length !== 1 ? 's' : ''}
                </span>
              )}
            </div>

            {loadingCritical ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 size={24} className="animate-spin text-brand-400" />
              </div>
            ) : criticalProducts.length === 0 ? (
              <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-xl p-4">
                <CheckCircle2 size={20} className="text-green-600 flex-shrink-0" />
                <p className="text-sm text-green-700 font-medium">Todo el inventario está sobre el stock mínimo. ✓</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th className="text-left py-2 px-4 text-xs font-medium text-gray-500">Producto</th>
                      <th className="text-left py-2 px-4 text-xs font-medium text-gray-500">Categoría</th>
                      <th className="text-right py-2 px-4 text-xs font-medium text-gray-500">Stock actual</th>
                      <th className="text-right py-2 px-4 text-xs font-medium text-gray-500">Mínimo</th>
                      <th className="text-center py-2 px-4 text-xs font-medium text-gray-500">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {criticalProducts.map(p => (
                      <tr key={p.id} className="hover:bg-gray-50">
                        <td className="py-2.5 px-4">
                          <p className="font-medium text-gray-700">{p.name}</p>
                          <p className="text-xs font-mono text-gray-400">{p.sku}</p>
                        </td>
                        <td className="py-2.5 px-4 text-xs text-gray-500">{p.category}</td>
                        <td className="py-2.5 px-4 text-right font-bold text-red-600">{p.stock} {p.unit}</td>
                        <td className="py-2.5 px-4 text-right text-gray-400">{p.min_stock}</td>
                        <td className="py-2.5 px-4 text-center">
                          {p.stock === 0
                            ? <span className="badge-danger">Sin stock</span>
                            : <span className="badge-warning">Crítico</span>
                          }
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="card p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-1">Enviar alerta ahora</h3>
            <p className="text-xs text-gray-500 mb-4">
              Envía el reporte de stock crítico por correo a todos los administradores activos.
              Las alertas también se envían automáticamente a las 8:00 AM cada día.
            </p>
            {sendResult && (
              <div className={`flex items-start gap-3 rounded-xl p-4 mb-4 ${sendResult.ok ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                {sendResult.ok
                  ? <CheckCircle2 size={16} className="text-green-600 flex-shrink-0 mt-0.5" />
                  : <AlertTriangle size={16} className="text-red-600 flex-shrink-0 mt-0.5" />
                }
                <p className={`text-sm ${sendResult.ok ? 'text-green-700' : 'text-red-700'}`}>{sendResult.msg}</p>
              </div>
            )}
            <div className="flex items-center gap-3 bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4">
              <Mail size={18} className="text-blue-600 flex-shrink-0" />
              <div>
                <p className="text-xs font-semibold text-blue-800">Configuración de correo</p>
                <p className="text-xs text-blue-600 mt-0.5">
                  Configura las variables <code className="bg-blue-100 px-1 rounded">MAIL_*</code> en el archivo <code className="bg-blue-100 px-1 rounded">.env</code> del backend.
                </p>
              </div>
            </div>
            <button
              onClick={() => { setSendResult(null); sendAlertMutation.mutate() }}
              disabled={sendAlertMutation.isPending}
              className="btn-primary flex items-center gap-2 disabled:opacity-60"
            >
              {sendAlertMutation.isPending
                ? <><Loader2 size={15} className="animate-spin" /> Enviando...</>
                : <><Send size={15} /> Enviar alerta ahora</>
              }
            </button>
          </div>

          <div className="card p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Configuración SMTP en .env</h3>
            <pre className="bg-gray-900 text-green-400 text-xs rounded-xl p-4 overflow-x-auto leading-relaxed">{`MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=tu@correo.com
MAIL_PASSWORD=tu_contraseña_app
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=tu@correo.com
MAIL_FROM_NAME="Mirmi Inventario"`}</pre>
            <p className="text-xs text-gray-400 mt-2">Para Gmail usa una <strong>Contraseña de Aplicación</strong>, no tu contraseña normal.</p>
          </div>
        </div>
      )}
    </div>
  )
}
