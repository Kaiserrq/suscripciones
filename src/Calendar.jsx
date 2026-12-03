import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { addDays, addMonths, dueDate, formatDate } from './data'

const weekdays = [
  ['Lun', 'Lunes'], ['Mar', 'Martes'], ['Mié', 'Miércoles'], ['Jue', 'Jueves'],
  ['Vie', 'Viernes'], ['Sáb', 'Sábado'], ['Dom', 'Domingo'],
]

const monthStart = (value) => value.slice(0, 8) + '01'
const mondayOffset = (value) => (new Date(value + 'T00:00:00Z').getUTCDay() + 6) % 7
const fullDate = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }
const minimumDate = '0001-01-01'
const maximumDate = '9999-12-31'

export default function Calendar({ items, today, onEdit, loading, unavailable }) {
  const [selected, setSelected] = useState(today)
  const [focused, setFocused] = useState(today)
  const dateButton = useRef(null)
  const moveFocus = useRef(false)
  const start = monthStart(focused)
  const end = start === '9999-12-01' ? '9999-12-32' : addMonths(start, 1)
  const days = []
  for (let date = start; date < end; date = date === maximumDate ? end : addDays(date, 1)) days.push(date)
  const leading = mondayOffset(start)
  const monthName = formatDate(start, { month: 'long', year: 'numeric' })
  const entries = useMemo(() => {
    const occurrences = new Map()
    const from = today > start ? today : start
    if (from >= end || unavailable || loading) return occurrences

    for (const item of items) {
      const date = dueDate(item, from)
      if (!date || date < from || date >= end) continue
      if (!occurrences.has(date)) occurrences.set(date, [])
      occurrences.get(date).push(item)
    }
    return occurrences
  }, [items, today, start, end, unavailable, loading])

  const selectedHere = selected >= start && selected < end
  const selectedItems = entries.get(selected) ?? []
  const count = Array.from(entries.values()).reduce((total, group) => total + group.length, 0)

  useLayoutEffect(() => {
    if (moveFocus.current) {
      dateButton.current?.focus()
      moveFocus.current = false
    }
  }, [focused])

  function handleDateKey(event, date) {
    const startOfWeek = mondayOffset(date)
    const offsets = {
      ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7,
      Home: -startOfWeek, End: 6 - startOfWeek,
    }
    let next
    if (event.key === 'PageUp' || event.key === 'PageDown') {
      const step = (event.key === 'PageUp' ? -1 : 1) * (event.shiftKey ? 12 : 1)
      const [year, month] = date.slice(0, 7).split('-').map(Number)
      const target = (year - 1) * 12 + month - 1 + step
      next = target < 0 ? minimumDate : target >= 9999 * 12 ? maximumDate : addMonths(date, step)
    } else if (Object.hasOwn(offsets, event.key)) {
      const remaining = Date.parse(maximumDate) - Date.parse(date)
      const elapsed = Date.parse(date) - Date.parse(minimumDate)
      const offset = offsets[event.key] * 86_400_000
      next = offset < -elapsed ? minimumDate : offset > remaining ? maximumDate : addDays(date, offsets[event.key])
    } else {
      return
    }
    event.preventDefault()
    if (next !== focused) {
      moveFocus.current = true
      setFocused(next)
    }
  }

  const cells = [...Array(leading).fill(null), ...days]
  while (cells.length % 7) cells.push(null)
  const weeks = Array.from({ length: cells.length / 7 }, (_, index) => cells.slice(index * 7, index * 7 + 7))

  return (
    <section className="panel calendar-panel" aria-labelledby="calendar-heading">
      <div className="panel-heading calendar-heading">
        <h2 id="calendar-heading">Calendario de vencimientos</h2>
        {!loading && !unavailable && <span className="result-count">{count} {count === 1 ? 'fecha programada' : 'fechas programadas'}</span>}
      </div>
      <div className="calendar-toolbar">
        <h3 id="calendar-month" aria-live="polite">{monthName}</h3>
        <div className="calendar-controls">
          <button type="button" className="calendar-today" onClick={() => { setFocused(today); setSelected(today) }}>Hoy</button>
          <button type="button" className="icon-button" aria-label="Mes anterior" disabled={start === minimumDate} onClick={() => setFocused(addMonths(start, -1))}><ChevronLeft size={17} aria-hidden="true" /></button>
          <button type="button" className="icon-button" aria-label="Mes siguiente" disabled={start === '9999-12-01'} onClick={() => setFocused(end)}><ChevronRight size={17} aria-hidden="true" /></button>
        </div>
      </div>
      <table className="calendar-grid" role="grid" aria-labelledby="calendar-month">
        <thead><tr>{weekdays.map(([short, long]) => <th scope="col" key={short} aria-label={long}>{short}</th>)}</tr></thead>
        <tbody>{weeks.map((week, index) => <tr key={index}>{week.map((date, column) => {
          if (!date) return <td key={column} />
          const size = entries.get(date)?.length ?? 0
          const label = size === 1 ? ', 1 vencimiento' : size ? `, ${size} vencimientos` : ''
          return <td key={column} aria-selected={date === selected}>
            <button
              className="calendar-day"
              type="button"
              data-date={date}
              aria-label={formatDate(date, fullDate) + label}
              aria-current={date === today ? 'date' : undefined}
              ref={date === focused ? dateButton : null}
              tabIndex={date === focused ? 0 : -1}
              onKeyDown={(event) => handleDateKey(event, date)}
              onClick={() => { setFocused(date); setSelected(date) }}
            >
              <span>{Number(date.slice(-2))}</span>
              <span className="calendar-dots" aria-hidden="true">
                {Array.from({ length: Math.min(size, 3) }, (_, index) => <i key={index} />)}
              </span>
            </button>
          </td>
        })}</tr>)}</tbody>
      </table>
      <div className="calendar-agenda">
        <div role="status">
          {selectedHere && <h3>{formatDate(selected, fullDate)}</h3>}
          {(loading || unavailable || !selectedHere || !selectedItems.length) &&
            <p>{loading ? 'Cargando vencimientos…' : unavailable ? 'Vencimientos no disponibles.' : !selectedHere ? 'Elige un día para ver sus vencimientos.' : 'No hay vencimientos programados para este día.'}</p>}
          {selectedHere && selectedItems.length > 0 && <span className="visually-hidden">{selectedItems.length} {selectedItems.length === 1 ? 'vencimiento' : 'vencimientos'}</span>}
        </div>
        {selectedHere && selectedItems.length > 0 && <ul>{selectedItems.map((item) => (
          <li key={item.id}>
            <button type="button" onClick={() => onEdit(item)} aria-label={'Editar ' + item.name}>
              <span><strong>{item.name}</strong><small>{item.plan === 'paid' ? 'Renovación' : item.plan === 'trial' ? 'Fin de prueba' : 'Vencimiento'}</small></span>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </li>
        ))}</ul>}
      </div>
    </section>
  )
}
