import * as XLSX from 'xlsx'

/**
 * Lee un archivo .xlsx/.xls/.csv y retorna array de objetos
 * usando la primera fila como cabeceras.
 */
export function parseExcelFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result)
        const wb   = XLSX.read(data, { type: 'array' })
        const ws   = wb.Sheets[wb.SheetNames[0]]
        const rows = XLSX.utils.sheet_to_json(ws, {
          header: 0,
          defval: '',
          raw: false, // todo como string para normalizar
        })
        resolve(rows)
      } catch (err) {
        reject(new Error('No se pudo leer el archivo. Asegúrate de que sea .xlsx, .xls o .csv'))
      }
    }
    reader.onerror = () => reject(new Error('Error al leer el archivo'))
    reader.readAsArrayBuffer(file)
  })
}

/**
 * Genera y descarga una plantilla Excel de ejemplo.
 */
export function downloadTemplate(columns) {
  const header = columns.map(c => c.label.replace(' *', ''))
  const example = columns.map(c => c.example)
  const ws = XLSX.utils.aoa_to_sheet([header, example])
  ws['!cols'] = columns.map(() => ({ wch: 20 }))
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Plantilla')
  XLSX.writeFile(wb, 'plantilla_importacion_productos.xlsx')
}
