const maxMinor = 1_000_000_000_000
const decimal = /^(\d+)(?:[.,](\d{1,2}))?$/
const brazilianDecimal = /^([1-9]\d{0,2}(?:\.\d{3})+),(\d{1,2})$/
const brazilianInteger = /^([1-9]\d{0,2}(?:\.\d{3}){2,})$/

export function parseMinor(value: FormDataEntryValue | null, maximum = maxMinor): number | null {
  if (typeof value !== 'string') return null
  const text = value.trim()
  // A lone dot followed by three digits is ambiguous: require a decimal comma
  // or at least two thousands groups to recognize Brazilian grouping.
  const parts = decimal.exec(text) ?? brazilianDecimal.exec(text) ?? brazilianInteger.exec(text)
  if (!parts) return null
  const digits = parts[1].replaceAll('.', '') + (parts[2] ?? '').padEnd(2, '0')
  const minor = Number(digits)
  return Number.isSafeInteger(minor) && minor <= Math.min(maximum, maxMinor) ? minor : null
}

// HTML number fields require an ungrouped decimal with a dot.
export function formatMinor(minor: number) {
  return `${Math.floor(minor / 100)}.${String(minor % 100).padStart(2, '0')}`
}
