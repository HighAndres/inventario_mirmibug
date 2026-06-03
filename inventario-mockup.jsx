
import { useState } from "react"

const BRAND = "#4f46e5"
const SIDEBAR_BG = "#1e1b4b"
const SIDEBAR_ACTIVE = "#4f46e5"

const NAV = [
  { icon: "⊞", label: "Dashboard" },
  { icon: "📦", label: "Productos" },
  { icon: "🏷️", label: "Categorías" },
  { icon: "🏭", label: "Almacenes" },
  { icon: "↔️", label: "Movimientos" },
  { icon: "🏢", label: "Proveedores" },
  { icon: "🛒", label: "Órdenes Compra" },
  { icon: "👥", label: "Clientes" },
  { icon: "🚚", label: "Órdenes Salida" },
  { icon: "📊", label: "Reportes" },
]

const SCREENS = ["Dashboard", "Productos", "Órdenes Compra", "Clientes", "Configuración"]

/* ── mini components ── */
function Badge({ color, children }) {
  const styles = {
    green:  { background: "#d1fae5", color: "#065f46" },
    red:    { background: "#fee2e2", color: "#dc2626" },
    yellow: { background: "#fef9c3", color: "#a16207" },
    blue:   { background: "#dbeafe", color: "#1d4ed8" },
    gray:   { background: "#f1f5f9", color: "#475569" },
    indigo: { background: "#e0e7ff", color: "#4338ca" },
  }
  return (
    <span style={{ ...styles[color], padding: "2px 8px", borderRadius: 20, fontSize: 10, fontWeight: 600 }}>
      {children}
    </span>
  )
}

function KPICard({ label, value, sub, color, icon }) {
  return (
    <div style={{ background: "#fff", borderRadius: 12, padding: "16px 18px", border: "1px solid #e2e8f0", flex: 1 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <p style={{ fontSize: 11, color: "#94a3b8", marginBottom: 4 }}>{label}</p>
          <p style={{ fontSize: 22, fontWeight: 700, color: "#0f172a" }}>{value}</p>
          {sub && <p style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>{sub}</p>}
        </div>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: color + "20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
          {icon}
        </div>
      </div>
    </div>
  )
}

/* ── SCREENS ── */
function DashboardScreen() {
  const bars = [42, 68, 55, 80, 63, 91]
  const months = ["Nov", "Dic", "Ene", "Feb", "Mar", "Abr"]
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* KPIs */}
      <div style={{ display: "flex", gap: 12 }}>
        <KPICard label="Total Productos" value="1,248" sub="+12 este mes" color="#4f46e5" icon="📦" />
        <KPICard label="Valor Inventario" value="$842,340" sub="MXN" color="#059669" icon="💰" />
        <KPICard label="Movimientos hoy" value="34" sub="18 entradas · 16 salidas" color="#f59e0b" icon="↔️" />
        <KPICard label="Stock Crítico" value="7" sub="productos bajo mínimo" color="#ef4444" icon="⚠️" />
      </div>

      <div style={{ display: "flex", gap: 12 }}>
        {/* Chart */}
        <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 16, flex: 2 }}>
          <p style={{ fontSize: 12, fontWeight: 600, color: "#1e293b", marginBottom: 14 }}>Movimientos — últimos 6 meses</p>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 90 }}>
            {bars.map((h, i) => (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                <div style={{ width: "100%", height: h, background: `linear-gradient(180deg, ${BRAND}, #818cf8)`, borderRadius: "4px 4px 0 0", opacity: 0.85 }} />
                <span style={{ fontSize: 9, color: "#94a3b8" }}>{months[i]}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Critical stock */}
        <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 16, flex: 1 }}>
          <p style={{ fontSize: 12, fontWeight: 600, color: "#1e293b", marginBottom: 10 }}>⚠️ Stock Crítico</p>
          {[
            { name: "Tornillo 1/4\"", stock: 0, min: 50 },
            { name: "Pintura Blanca", stock: 3, min: 20 },
            { name: "Cable UTP Cat6", stock: 8, min: 30 },
          ].map((p, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0", borderBottom: i < 2 ? "1px solid #f8fafc" : "none" }}>
              <span style={{ fontSize: 11, color: "#374151" }}>{p.name}</span>
              <Badge color={p.stock === 0 ? "red" : "yellow"}>{p.stock === 0 ? "Sin stock" : `${p.stock} uds`}</Badge>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function ProductosScreen() {
  const products = [
    { name: "Tornillo Hexagonal 1/4\"", sku: "TRN-001", cat: "Ferretería", stock: 0,    price: "$2.50",  status: "red" },
    { name: "Pintura Vinílica Blanca",  sku: "PNT-045", cat: "Pintura",    stock: 3,    price: "$185.00", status: "yellow" },
    { name: "Cable UTP Cat6 (metro)",   sku: "CAB-012", cat: "Eléctrico",  stock: 8,    price: "$12.00",  status: "yellow" },
    { name: "Cemento Portland 50kg",    sku: "CEM-003", cat: "Construcción",stock: 142, price: "$220.00", status: "green" },
    { name: "Válvula de Paso 1/2\"",    sku: "VLV-007", cat: "Plomería",   stock: 67,   price: "$48.00",  status: "green" },
    { name: "Foco LED 12W",             sku: "FOC-021", cat: "Eléctrico",  stock: 305,  price: "$35.00",  status: "green" },
  ]
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {/* Toolbar */}
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <div style={{ flex: 1, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, padding: "7px 12px", fontSize: 12, color: "#94a3b8" }}>
          🔍  Buscar productos...
        </div>
        <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, padding: "7px 12px", fontSize: 12, color: "#64748b" }}>Todas las categorías ▾</div>
        <button style={{ background: BRAND, color: "#fff", border: "none", borderRadius: 8, padding: "7px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>+ Nuevo Producto</button>
      </div>
      {/* Table */}
      <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
          <thead>
            <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
              {["Producto", "SKU", "Categoría", "Stock", "Precio", "Estado"].map(h => (
                <th key={h} style={{ padding: "9px 14px", textAlign: "left", fontSize: 10, color: "#64748b", fontWeight: 600, textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {products.map((p, i) => (
              <tr key={i} style={{ borderBottom: "1px solid #f8fafc" }}>
                <td style={{ padding: "10px 14px", fontWeight: 600, color: "#1e293b" }}>{p.name}</td>
                <td style={{ padding: "10px 14px", fontFamily: "monospace", color: BRAND, fontSize: 11 }}>{p.sku}</td>
                <td style={{ padding: "10px 14px", color: "#64748b" }}>{p.cat}</td>
                <td style={{ padding: "10px 14px", fontWeight: 700, color: p.stock === 0 ? "#dc2626" : p.stock < 10 ? "#d97706" : "#1e293b" }}>{p.stock}</td>
                <td style={{ padding: "10px 14px", color: "#1e293b" }}>{p.price}</td>
                <td style={{ padding: "10px 14px" }}><Badge color={p.status}>{p.status === "green" ? "Normal" : p.status === "yellow" ? "Crítico" : "Sin stock"}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function OrdenesCompraScreen() {
  const orders = [
    { folio: "OC-2024-0012", supplier: "Ferretería del Norte", date: "18 Abr 2024", total: "$18,450.00", status: "confirmada", statusColor: "yellow" },
    { folio: "OC-2024-0011", supplier: "Pinturas Selecta",     date: "15 Abr 2024", total: "$6,800.00",  status: "recibida",   statusColor: "indigo" },
    { folio: "OC-2024-0010", supplier: "ElectroSupplies SA",   date: "12 Abr 2024", total: "$22,300.00", status: "enviada",    statusColor: "blue" },
    { folio: "OC-2024-0009", supplier: "CementosMx",           date: "10 Abr 2024", total: "$31,200.00", status: "recibida",   statusColor: "indigo" },
    { folio: "OC-2024-0008", supplier: "Plomería Hernández",   date: "05 Abr 2024", total: "$4,560.00",  status: "cancelada",  statusColor: "red" },
  ]
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", gap: 8 }}>
        <div style={{ flex: 1, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, padding: "7px 12px", fontSize: 12, color: "#94a3b8" }}>🔍  Buscar por folio o proveedor...</div>
        <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, padding: "7px 12px", fontSize: 12, color: "#64748b" }}>Todos los estados ▾</div>
        <button style={{ background: BRAND, color: "#fff", border: "none", borderRadius: 8, padding: "7px 14px", fontSize: 12, fontWeight: 600 }}>+ Nueva Orden</button>
      </div>
      <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
          <thead>
            <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
              {["Folio", "Proveedor", "Fecha", "Total", "Estado", "Acciones"].map(h => (
                <th key={h} style={{ padding: "9px 14px", textAlign: "left", fontSize: 10, color: "#64748b", fontWeight: 600, textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orders.map((o, i) => (
              <tr key={i} style={{ borderBottom: "1px solid #f8fafc" }}>
                <td style={{ padding: "10px 14px", fontFamily: "monospace", color: BRAND, fontWeight: 600 }}>{o.folio}</td>
                <td style={{ padding: "10px 14px", color: "#1e293b", fontWeight: 500 }}>{o.supplier}</td>
                <td style={{ padding: "10px 14px", color: "#64748b" }}>{o.date}</td>
                <td style={{ padding: "10px 14px", fontWeight: 700, color: "#1e293b" }}>{o.total}</td>
                <td style={{ padding: "10px 14px" }}><Badge color={o.statusColor}>{o.status.charAt(0).toUpperCase() + o.status.slice(1)}</Badge></td>
                <td style={{ padding: "10px 14px" }}>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 6, padding: "3px 8px", fontSize: 11, cursor: "pointer" }}>PDF</button>
                    {o.status === "confirmada" && <button style={{ background: "#d1fae5", border: "none", borderRadius: 6, padding: "3px 8px", fontSize: 11, color: "#065f46", cursor: "pointer" }}>Recibir ✓</button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function ClientesScreen() {
  const clients = [
    { name: "Constructora Garza",     code: "CLI-0001", contact: "Ing. Garza", email: "compras@garza.mx",    orders: 14, credit: "30d · $50,000", active: true },
    { name: "Ferretería El Martillo", code: "CLI-0002", contact: "Pedro López",email: "pedidos@martillo.com", orders: 8,  credit: "15d · $20,000", active: true },
    { name: "Obras y Servicios MX",   code: "CLI-0003", contact: "Arq. Ruiz",  email: "ruiz@obrasm.com",      orders: 22, credit: "45d · $100,000",active: true },
    { name: "Plomería Express",       code: "CLI-0004", contact: "J. Martínez",email: "jm@plomex.com",         orders: 3,  credit: "0d",            active: false },
    { name: "Electro Instalaciones",  code: "CLI-0005", contact: "R. Torres",  email: "rt@electro.mx",         orders: 11, credit: "30d · $35,000", active: true },
    { name: "Acabados Modernos",      code: "CLI-0006", contact: "D. Peña",    email: "dp@acabados.mx",         orders: 6,  credit: "20d · $15,000", active: true },
  ]
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", gap: 8 }}>
        <div style={{ flex: 1, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, padding: "7px 12px", fontSize: 12, color: "#94a3b8" }}>🔍  Buscar por nombre, código o email...</div>
        <button style={{ background: BRAND, color: "#fff", border: "none", borderRadius: 8, padding: "7px 14px", fontSize: 12, fontWeight: 600 }}>+ Nuevo Cliente</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
        {clients.map((c, i) => (
          <div key={i} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 14, opacity: c.active ? 1 : 0.6 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: "#ecfdf5", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>👥</div>
                <div>
                  <p style={{ fontWeight: 600, fontSize: 12, color: "#1e293b" }}>{c.name}</p>
                  <p style={{ fontSize: 10, color: BRAND, fontFamily: "monospace" }}>{c.code}</p>
                </div>
              </div>
              <div style={{ display: "flex", gap: 4 }}>
                <button style={{ background: "none", border: "none", cursor: "pointer", fontSize: 14 }}>✏️</button>
                <button style={{ background: "none", border: "none", cursor: "pointer", fontSize: 14 }}>🗑️</button>
              </div>
            </div>
            <div style={{ fontSize: 11, color: "#64748b", display: "flex", flexDirection: "column", gap: 3 }}>
              <div>👤 {c.contact}</div>
              <div>✉️ {c.email}</div>
            </div>
            <div style={{ marginTop: 10, paddingTop: 8, borderTop: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 11 }}>
              <span style={{ color: "#64748b" }}>{c.orders} órdenes</span>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ color: "#94a3b8", fontSize: 10 }}>{c.credit}</span>
                <Badge color={c.active ? "green" : "gray"}>{c.active ? "Activo" : "Inactivo"}</Badge>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function ConfigScreen() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 640 }}>
      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, background: "#f1f5f9", padding: 4, borderRadius: 12, width: "fit-content" }}>
        {["Perfil del cliente", "Apariencia", "Alertas de Stock"].map((t, i) => (
          <div key={t} style={{ padding: "6px 14px", borderRadius: 8, fontSize: 12, fontWeight: 500, background: i === 0 ? "#fff" : "transparent", color: i === 0 ? BRAND : "#64748b", boxShadow: i === 0 ? "0 1px 3px #0001" : "none", cursor: "pointer" }}>{t}</div>
        ))}
      </div>

      {/* Client card */}
      <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 18 }}>
        <p style={{ fontSize: 13, fontWeight: 600, color: "#1e293b", marginBottom: 16 }}>🏢 Datos del cliente</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div style={{ gridColumn: "1 / -1" }}>
            <label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 4 }}>Nombre de la empresa</label>
            <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, padding: "8px 12px", fontSize: 12, color: "#1e293b" }}>Constructora Garza SA de CV</div>
          </div>
          <div>
            <label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 4 }}>País</label>
            <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, padding: "8px 12px", fontSize: 12, color: "#1e293b" }}>México</div>
          </div>
          <div>
            <label style={{ fontSize: 11, color: "#64748b", display: "block", marginBottom: 4 }}>Moneda</label>
            <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, padding: "8px 12px", fontSize: 12, color: "#1e293b" }}>MXN ▾</div>
          </div>
        </div>
      </div>

      {/* Industry */}
      <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 18 }}>
        <p style={{ fontSize: 13, fontWeight: 600, color: "#1e293b", marginBottom: 4 }}>📦 Tipo de operación</p>
        <p style={{ fontSize: 11, color: "#94a3b8", marginBottom: 12 }}>Define el giro del negocio</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {[
            { v: "general", l: "General / Genérico", active: false },
            { v: "construction", l: "Construcción / Materiales", active: true },
            { v: "retail", l: "Comercio / Retail", active: false },
            { v: "manufacturing", l: "Manufactura / Producción", active: false },
          ].map(ind => (
            <div key={ind.v} style={{ padding: "10px 12px", borderRadius: 10, border: `2px solid ${ind.active ? BRAND : "#e2e8f0"}`, background: ind.active ? "#eef2ff" : "#fff" }}>
              <p style={{ fontSize: 11, fontWeight: 600, color: ind.active ? "#4338ca" : "#374151" }}>{ind.l}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Mirmibug note */}
      <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 10, padding: 12, display: "flex", gap: 10 }}>
        <div style={{ width: 24, height: 24, borderRadius: 6, background: BRAND, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>📦</div>
        <div>
          <p style={{ fontSize: 11, fontWeight: 600, color: "#374151" }}>Marca Mirmibug</p>
          <p style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>El software siempre muestra "by Mirmibug" como atribución del producto.</p>
        </div>
      </div>

      <button style={{ width: "fit-content", background: BRAND, color: "#fff", border: "none", borderRadius: 8, padding: "8px 20px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>Guardar perfil</button>
    </div>
  )
}

const SCREEN_MAP = {
  "Dashboard":       <DashboardScreen />,
  "Productos":       <ProductosScreen />,
  "Órdenes Compra":  <OrdenesCompraScreen />,
  "Clientes":        <ClientesScreen />,
  "Configuración":   <ConfigScreen />,
}

export default function App() {
  const [active, setActive] = useState("Dashboard")

  const navLabel = {
    "Dashboard":      "Dashboard",
    "Productos":      "Productos",
    "Órdenes Compra": "Órdenes de Compra",
    "Clientes":       "Clientes",
    "Configuración":  "Configuración",
  }

  return (
    <div style={{ fontFamily: "'Inter', system-ui, sans-serif", display: "flex", height: "100vh", background: "#f8fafc", overflow: "hidden" }}>

      {/* ── Sidebar ── */}
      <aside style={{ width: 220, background: SIDEBAR_BG, display: "flex", flexDirection: "column", flexShrink: 0 }}>

        {/* Brand header */}
        <div style={{ padding: "18px 14px", borderBottom: "1px solid #ffffff15", display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: 10, background: SIDEBAR_ACTIVE, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>📦</div>
          <div>
            <p style={{ color: "#fff", fontWeight: 700, fontSize: 13, lineHeight: 1.2 }}>Mirmi</p>
            <p style={{ color: "#a5b4fc", fontSize: 10 }}>Inventario</p>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "12px 8px", display: "flex", flexDirection: "column", gap: 2, overflowY: "auto" }}>
          {NAV.map(({ icon, label }) => {
            const screenKey = label === "Órdenes Compra" ? "Órdenes Compra" : label === "Órdenes Salida" ? null : label
            const isActive = screenKey && active === screenKey
            return (
              <div
                key={label}
                onClick={() => screenKey && setActive(screenKey)}
                style={{
                  display: "flex", alignItems: "center", gap: 10,
                  padding: "8px 10px", borderRadius: 8,
                  background: isActive ? SIDEBAR_ACTIVE : "transparent",
                  color: isActive ? "#fff" : "#a5b4fc",
                  fontSize: 12, fontWeight: 500, cursor: "pointer",
                  transition: "all 0.15s",
                }}
              >
                <span style={{ fontSize: 14 }}>{icon}</span>
                <span>{label}</span>
              </div>
            )
          })}
        </nav>

        {/* Footer */}
        <div style={{ borderTop: "1px solid #ffffff15", padding: 10 }}>
          <div
            onClick={() => setActive("Configuración")}
            style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 10px", borderRadius: 8, color: active === "Configuración" ? "#fff" : "#a5b4fc", background: active === "Configuración" ? SIDEBAR_ACTIVE : "transparent", fontSize: 12, cursor: "pointer" }}
          >
            <span>⚙️</span> Configuración
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", borderRadius: 8, background: "#ffffff0a", marginTop: 4 }}>
            <div style={{ width: 26, height: 26, borderRadius: "50%", background: "#4f46e5", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 11, fontWeight: 700 }}>A</div>
            <div>
              <p style={{ color: "#fff", fontSize: 11, fontWeight: 500 }}>Admin</p>
              <p style={{ color: "#a5b4fc", fontSize: 10 }}>Superadmin</p>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main ── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

        {/* Header */}
        <header style={{ background: "#fff", borderBottom: "1px solid #e2e8f0", padding: "0 24px", height: 52, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <h1 style={{ fontSize: 15, fontWeight: 600, color: "#0f172a" }}>{navLabel[active] ?? active}</h1>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, cursor: "pointer" }}>🔔</div>
            <div style={{ width: 28, height: 28, borderRadius: "50%", background: BRAND, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 12, fontWeight: 700 }}>A</div>
          </div>
        </header>

        {/* Screen selector tabs */}
        <div style={{ background: "#fff", borderBottom: "1px solid #e2e8f0", padding: "0 24px", display: "flex", gap: 0 }}>
          {SCREENS.map(s => (
            <button
              key={s}
              onClick={() => setActive(s)}
              style={{
                padding: "8px 16px", fontSize: 12, fontWeight: 500, border: "none", background: "none", cursor: "pointer",
                color: active === s ? BRAND : "#64748b",
                borderBottom: active === s ? `2px solid ${BRAND}` : "2px solid transparent",
              }}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Content */}
        <main style={{ flex: 1, overflowY: "auto", padding: 20 }}>
          {SCREEN_MAP[active] ?? <div style={{ color: "#94a3b8", textAlign: "center", marginTop: 60 }}>Pantalla: {active}</div>}
        </main>
      </div>
    </div>
  )
}
