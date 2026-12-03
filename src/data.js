export const plans = {
  paid: 'De pago',
  trial: 'Prueba gratis',
  free: 'Gratis',
  one_off: 'Pago único',
}

export const frequencies = {
  monthly: 'Mensual',
  quarterly: 'Trimestral',
  yearly: 'Anual',
  manual: 'Sin recurrencia',
}

export const categories = ['Entretenimiento', 'Productividad', 'Diseño', 'Almacenamiento', 'Educación', 'Otros']
export const currencies = ['PEN', 'USD', 'EUR']
const monthsPerCycle = { monthly: 1, quarterly: 3, yearly: 12 }
const dayMs = 86_400_000

export const dateKey = (date = new Date()) => [
  date.getFullYear(),
  String(date.getMonth() + 1).padStart(2, '0'),
  String(date.getDate()).padStart(2, '0'),
].join('-')

const utcDate = (value) => new Date(value + 'T00:00:00Z')

export function addDays(value, count) {
  const date = utcDate(value)
  date.setUTCDate(date.getUTCDate() + count)
  return date.toISOString().slice(0, 10)
}

export function addMonths(value, count) {
  const date = utcDate(value)
  const day = date.getUTCDate()
  date.setUTCDate(1)
  date.setUTCMonth(date.getUTCMonth() + count)
  const last = new Date(date)
  last.setUTCMonth(last.getUTCMonth() + 1, 0)
  date.setUTCDate(Math.min(day, last.getUTCDate()))
  return date.toISOString().slice(0, 10)
}

export function dueDate(item, today) {
  const anchor = item.renewal_date
  const cycle = monthsPerCycle[item.frequency]
  if (!anchor || anchor >= today || item.plan !== 'paid' || !cycle) return anchor

  const [year, month] = today.split('-').map(Number)
  const [anchorYear, anchorMonth] = anchor.split('-').map(Number)
  const months = (year - anchorYear) * 12 + month - anchorMonth
  const offset = Math.floor(months / cycle) * cycle
  const candidate = addMonths(anchor, offset)
  return candidate >= today ? candidate : addMonths(anchor, offset + cycle)
}

export const daysUntil = (value, today) => (utcDate(value) - utcDate(today)) / dayMs

export const formatDate = (value, options = { day: 'numeric', month: 'short' }) =>
  new Intl.DateTimeFormat('es-PE', { ...options, timeZone: 'UTC' }).format(utcDate(value))

export const money = (amount, currency) => new Intl.NumberFormat('es-PE', {
  style: 'currency',
  currency,
  currencyDisplay: 'narrowSymbol',
}).format(amount)

export function describe(item, today) {
  const due = dueDate(item, today)
  const remaining = due ? daysUntil(due, today) : Infinity
  if (item.start_date > today) return { label: 'Programada', tone: 'quiet', due, remaining }
  if (remaining < 0) return { label: 'Vencida', tone: 'expired', due, remaining }
  if (item.plan === 'trial') return { label: 'En prueba', tone: 'trial', due, remaining }
  if (item.plan === 'free') return { label: 'Gratis', tone: 'quiet', due, remaining }
  return { label: remaining <= 7 ? 'Por vencer' : 'Activa', tone: remaining <= 7 ? 'warning' : 'active', due, remaining }
}

export function monthlyTotals(items, today) {
  const totals = new Map()
  for (const item of items) {
    const months = monthsPerCycle[item.frequency]
    if (item.plan === 'paid' && months && item.start_date <= today) {
      totals.set(item.currency, (totals.get(item.currency) ?? 0) + Number(item.amount) / months)
    }
  }
  return currencies.filter((currency) => totals.has(currency)).map((currency) => [currency, totals.get(currency)])
}

export function defaultItem(today) {
  return {
    name: '', category: 'Otros', plan: 'paid', amount: '', currency: 'PEN',
    frequency: 'monthly', start_date: today, renewal_date: addMonths(today, 1), notes: '',
  }
}

export function demoItems(today) {
  return [
    ['Netflix', 'Entretenimiento', 'paid', 44.90, 'monthly', 3],
    ['Spotify Premium', 'Entretenimiento', 'paid', 20.90, 'monthly', 7],
    ['Notion Plus', 'Productividad', 'trial', 0, 'monthly', 12],
    ['Google One', 'Almacenamiento', 'paid', 6.49, 'monthly', 17],
    ['Figma', 'Diseño', 'trial', 0, 'monthly', 23],
    ['Duolingo Max', 'Educación', 'paid', 179.90, 'yearly', 37],
  ].map(([name, category, plan, amount, frequency, offset], index) => {
    const renewal_date = addDays(today, offset)
    return {
      ...defaultItem(today), id: 'demo-' + index, name, category, plan, amount, frequency, renewal_date,
      start_date: addMonths(renewal_date, -(monthsPerCycle[frequency] ?? 1)),
    }
  })
}
