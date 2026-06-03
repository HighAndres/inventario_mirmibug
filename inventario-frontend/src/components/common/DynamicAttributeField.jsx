/**
 * Campo de formulario dinámico según el tipo de atributo de la categoría.
 * Soporta: text, number, boolean, select, multiselect, date
 */
export default function DynamicAttributeField({ definition, value, onChange }) {
  const { name, key, type, options = [], unit, is_required } = definition

  const handleChange = (val) => onChange(key, val)

  const label = (
    <label className="block text-xs font-medium text-gray-600 mb-1">
      {name}
      {unit && <span className="text-gray-400 ml-1">({unit})</span>}
      {is_required && <span className="text-red-500 ml-0.5">*</span>}
    </label>
  )

  if (type === 'boolean') {
    return (
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id={`attr-${key}`}
          checked={!!value}
          onChange={(e) => handleChange(e.target.checked)}
          className="w-4 h-4 rounded text-brand-600"
        />
        <label htmlFor={`attr-${key}`} className="text-xs font-medium text-gray-600">{name}</label>
      </div>
    )
  }

  if (type === 'select') {
    return (
      <div>
        {label}
        <select
          value={value ?? ''}
          onChange={(e) => handleChange(e.target.value)}
          className="input-field"
          required={is_required}
        >
          <option value="">Seleccionar...</option>
          {options.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      </div>
    )
  }

  if (type === 'multiselect') {
    const selected = Array.isArray(value) ? value : []
    const toggle = (opt) => {
      const next = selected.includes(opt)
        ? selected.filter(o => o !== opt)
        : [...selected, opt]
      handleChange(next)
    }
    return (
      <div>
        {label}
        <div className="flex flex-wrap gap-2">
          {options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => toggle(opt)}
              className={`px-3 py-1 rounded-full text-xs border transition-colors ${
                selected.includes(opt)
                  ? 'bg-brand-600 text-white border-brand-600'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-brand-400'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>
    )
  }

  const inputType = type === 'number' ? 'number' : type === 'date' ? 'date' : 'text'

  return (
    <div>
      {label}
      <input
        type={inputType}
        value={value ?? ''}
        onChange={(e) => handleChange(type === 'number' ? Number(e.target.value) : e.target.value)}
        className="input-field"
        required={is_required}
        placeholder={unit ? `ej: 100 ${unit}` : ''}
      />
    </div>
  )
}
