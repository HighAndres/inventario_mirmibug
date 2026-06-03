import * as XLSX from 'xlsx'

/**
 * Exporta datos a un archivo .xlsx con formato profesional.
 * @param {Object[]} sheets  - Array de { name, headers, rows, totals? }
 * @param {string}   filename - Nombre del archivo (sin extensión)
 */
export function exportToExcel(sheets, filename) {
  const wb = XLSX.utils.book_new()

  sheets.forEach(({ name, headers, rows, totals, colWidths }) => {
    // Construir array de arrays: [headers, ...rows, totals?]
    const data = [
      headers.map(h => h.label ?? h),
      ...rows,
      ...(totals ? [totals] : []),
    ]

    const ws = XLSX.utils.aoa_to_sheet(data)

    // Anchos de columna
    if (colWidths) {
      ws['!cols'] = colWidths.map(w => ({ wch: w }))
    }

    // Freeze primera fila (encabezados)
    ws['!freeze'] = { xSplit: 0, ySplit: 1 }

    XLSX.utils.book_append_sheet(wb, ws, name.substring(0, 31))
  })

  // Descargar
  XLSX.writeFile(wb, `${filename}_${formatDate()}.xlsx`)
}

/**
 * Exportación rápida de un solo dataset.
 */
export function exportSimple(data, filename, sheetName = 'Datos') {
  if (!data.length) return
  const ws  = XLSX.utils.json_to_sheet(data)
  const wb  = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, sheetName)
  XLSX.writeFile(wb, `${filename}_${formatDate()}.xlsx`)
}

function formatDate() {
  const d = new Date()
  return `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`
}
