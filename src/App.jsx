import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, CalendarClock, ChevronRight, CircleHelp,
  Cloud, CloudOff, CreditCard, Database, Download, Figma, GraduationCap, HardDrive, Layers3, LayoutDashboard,
  ListFilter, LockKeyhole, LogOut, Moon, Music2, Pencil, Plus, Repeat2, Search, Sparkles, Sun, Trash2, Wallet, X,
} from 'lucide-react'
import {
  addMonths, categories, currencies, dateKey, defaultItem, describe, formatDate, frequencies, money,
  monthlyTotals, plans,
} from './data'
import Calendar from './Calendar'
import Globe from './Globe'
import { isInstalled, requestInstallation } from './install'
import { useSubscriptions } from './storage'

const views = [
  { id: 'home', label: 'Resumen', icon: LayoutDashboard },
  { id: 'items', label: 'Suscripciones', icon: Layers3 },
  { id: 'upcoming', label: 'Vencimientos', icon: CalendarDays },
]

const categoryArt = {
  Entretenimiento: [Music2, 'pink'],
  Productividad: [Layers3, 'ink'],
  Diseño: [Figma, 'violet'],
  Almacenamiento: [HardDrive, 'blue'],
  Educación: [GraduationCap, 'leaf'],
  Otros: [CreditCard, 'sand'],
}

const themeKey = 'ciclo-theme'
const themeQuery = '(prefers-color-scheme: dark)'

function readTheme() {
  try {
    const value = localStorage.getItem(themeKey)
    return value === 'dark' || value === 'light' ? value : null
  } catch {
    return null
  }
}

function useTheme() {
  const [preference, setPreference] = useState(readTheme)
  const [systemDark, setSystemDark] = useState(() => window.matchMedia(themeQuery).matches)
  const theme = preference ?? (systemDark ? 'dark' : 'light')

  useEffect(() => {
    const media = window.matchMedia(themeQuery)
    const syncSystem = () => setSystemDark(media.matches)
    const syncPreference = (event) => {
      if (event.key === themeKey || event.key === null) setPreference(readTheme())
    }
    syncSystem()
    media.addEventListener('change', syncSystem)
    window.addEventListener('storage', syncPreference)
    return () => {
      media.removeEventListener('change', syncSystem)
      window.removeEventListener('storage', syncPreference)
    }
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#0c1719' : '#f0f2ea'
  }, [theme])

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setPreference(next)
    try {
      localStorage.setItem(themeKey, next)
    } catch {
      // The current tab can still switch themes when storage is unavailable.
    }
  }

  return { theme, toggleTheme }
}

function ThemeToggle({ theme, toggleTheme }) {
  const dark = theme === 'dark'
  return <button className="theme-toggle" type="button" aria-label="Modo oscuro" aria-pressed={dark} title={dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'} onClick={toggleTheme}>
    <Sun size={15} aria-hidden="true" />
    <Moon size={15} aria-hidden="true" />
  </button>
}

function Brand() {
  return <div className="brand"><span className="brand-mark"><Repeat2 size={22} strokeWidth={2.3} /></span>Ciclo<span className="brand-period">.</span></div>
}

function ServiceIcon({ item }) {
  const name = item.name.toLocaleLowerCase('es')
  const [Icon, color] = categoryArt[item.category] ?? categoryArt.Otros
  let graphic = <Icon size={19} strokeWidth={2} />
  let style = color
  if (name === 'netflix') {
    graphic = <b>N</b>
    style = 'netflix'
  } else if (name.includes('spotify')) {
    graphic = <Music2 size={19} strokeWidth={2.5} />
    style = 'spotify'
  } else if (name.includes('notion')) {
    graphic = <b>N</b>
    style = 'notion'
  } else if (name === 'google one') {
    graphic = <b>1</b>
    style = 'google'
  }
  return <span className={'service-icon ' + style} aria-hidden="true">{graphic}</span>
}

function Sidebar({ view, onView, demoMode, session, signOut, onHelp }) {
  return (
    <aside className="sidebar">
      <Brand />
      <nav className="navigation" aria-label="Navegación principal">
        <span className="navigation-title">Espacio personal</span>
        {views.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" aria-current={view === id ? 'page' : undefined} onClick={() => onView(id)}>
            <Icon size={18} strokeWidth={1.9} /><span>{label}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-end">
        <button className="help-link" type="button" onClick={onHelp}><CircleHelp size={18} /> Ayuda <ChevronRight className="help-arrow" size={15} /></button>
        <div className="profile">
          <span className="avatar" aria-hidden="true">{demoMode ? <CloudOff size={20} /> : session?.user?.email?.[0]?.toUpperCase() || 'C'}</span>
          <div className="profile-copy"><strong>{demoMode ? 'Modo local' : 'Mi cuenta'}</strong><span title={session?.user?.email}>{demoMode ? 'Guardado en este navegador' : session?.user?.email}</span></div>
          {!demoMode && <button className="icon-button sign-out" aria-label="Cerrar sesión" type="button" onClick={signOut}><LogOut size={17} /></button>}
        </div>
      </div>
    </aside>
  )
}

const keyOutline = 'M82 52H164L179 64V76L169 86H158V77H145V86H132V77H118V86H82A34 34 0 1 1 82 52ZM66 69a13 13 0 1 0-26 0 13 13 0 0 0 26 0Z'

function FloatingKey() {
  return (
    <div className="spending-key">
      <svg viewBox="0 0 200 144" fill="none">
        <defs>
          <linearGradient id="key-face" x1="61" y1="31" x2="110" y2="108" gradientUnits="userSpaceOnUse">
            <stop stopColor="#f6ffdd" /><stop offset=".21" stopColor="#d9f3ad" />
            <stop offset=".51" stopColor="#93c9a0" /><stop offset=".54" stopColor="#c9edb5" />
            <stop offset="1" stopColor="#5caa90" />
          </linearGradient>
          <linearGradient id="key-edge" x1="30" y1="67" x2="118" y2="106" gradientUnits="userSpaceOnUse">
            <stop stopColor="#9fdfad" /><stop offset=".4" stopColor="#4d947b" /><stop offset="1" stopColor="#245044" />
          </linearGradient>
          <linearGradient id="key-bevel" x1="31" y1="42" x2="139" y2="97" gradientUnits="userSpaceOnUse">
            <stop stopColor="#f0ffd9" /><stop offset=".53" stopColor="#c0e7ae" /><stop offset="1" stopColor="#659c81" />
          </linearGradient>
        </defs>
        <g transform="rotate(-29 101 72)" fillRule="evenodd" strokeLinejoin="round">
          <path d={keyOutline} transform="translate(0 11)" fill="url(#key-edge)" stroke="#336754" strokeWidth="1.3" />
          <path d={keyOutline} transform="translate(0 6)" fill="url(#key-edge)" stroke="#a9e8b68c" />
          <path d={keyOutline} transform="translate(0 2)" fill="url(#key-edge)" stroke="#8bcaa3" />
          <path d={keyOutline} fill="url(#key-face)" stroke="url(#key-bevel)" strokeWidth="1.6" />
          <circle cx="53" cy="69" r="17.5" stroke="#528971" strokeWidth="1.1" />
          <circle cx="53" cy="68" r="18.8" stroke="#e4fcc8bb" strokeWidth="1.3" />
          <path d="M30 60c3-10 11-17 22-17M91 59h69l11 8M99 68h58" stroke="#edfbd2" strokeWidth="1.35" strokeLinecap="round" />
          <path d="M99 72h58" stroke="#528571" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  )
}

function CycleArt({ intro = false }) {
  return (
    <div className="cycle-art" aria-hidden="true">
      <div className="cycle-ring cycle-outer" />
      <div className="cycle-ring cycle-middle" />
      <div className="cycle-ring cycle-inner" />
      <div className="cycle-axis" />
      {intro ? <>
        <svg className="cycle-diagram" viewBox="0 0 280 280" fill="none">
          <g className="cycle-ticks" stroke="#b3ecc193">
            {Array.from({ length: 32 }, (_, index) => (
              <path key={index} d={index % 4 === 0 ? 'M140 11v10' : 'M140 11v4'} transform={`rotate(${index * 11.25} 140 140)`} />
            ))}
          </g>
          <path className="cycle-trace" pathLength="1" d="M29 181A119 119 0 0 1 223 55M251 99A119 119 0 0 1 58 226" stroke="#c7f2b6" strokeWidth="1.2" />
          <g fill="#d1f7bb"><circle cx="29" cy="181" r="2" /><circle cx="251" cy="99" r="2" /><circle cx="140" cy="48" r="2" /><circle cx="140" cy="232" r="2" /></g>
        </svg>
        <div className="cycle-core"><Repeat2 size={40} strokeWidth={1.35} /></div>
        <div className="cycle-node cycle-calendar"><CalendarDays size={21} strokeWidth={1.7} /></div>
        <div className="cycle-node cycle-card"><CreditCard size={21} strokeWidth={1.7} /></div>
      </> : <FloatingKey />}
    </div>
  )
}

function Metric({ label, detail, value, icon: Icon, className, onClick }) {
  return <button type="button" className="metric" onClick={onClick}>
    <span className={'metric-icon ' + className}><Icon size={20} aria-hidden="true" /></span>
    <span className="metric-copy"><span className="metric-label">{label}</span><span className="metric-sub">{detail}</span></span>
    <strong>{value}</strong><ArrowUpRight className="metric-arrow" size={16} aria-hidden="true" />
  </button>
}

function Overview({ items, upcoming, today, onView, onTrials }) {
  const totals = monthlyTotals(items, today)
  const trialCount = items.filter((item) => item.tone === 'trial').length
  const dueCount = upcoming.filter((item) => item.remaining <= 30).length
  const [currency, setCurrency] = useState(null)
  const [selectedCurrency, amount] = totals.find(([code]) => code === currency) ?? totals[0] ?? ['PEN', 0]
  return (
    <section className="overview" aria-label="Resumen de suscripciones">
      <article className="spending">
        <CycleArt />
        <div className="spending-content">
          <h2 className="spending-label"><Wallet size={19} aria-hidden="true" /> Gasto mensual estimado</h2>
          <div className="total">{money(amount, selectedCurrency)}</div>
          {totals.length > 1
            ? <div className="currency-switch" role="group" aria-label="Moneda">{totals.map(([code]) => <button key={code} type="button" aria-pressed={selectedCurrency === code} onClick={() => setCurrency(code)}>{code}</button>)}</div>
            : <div className="spending-period"><strong>{selectedCurrency}</strong> Suscripciones recurrentes</div>}
        </div>
      </article>
      <div className="metrics">
        <Metric label="Vencen pronto" detail="Próximos 30 días" value={dueCount} icon={CalendarClock} className="due-icon" onClick={() => onView('upcoming')} />
        <Metric label="Pruebas activas" detail="En periodo gratuito" value={trialCount} icon={Sparkles} className="trial-icon" onClick={onTrials} />
      </div>
    </section>
  )
}

function Amount({ item }) {
  if (item.plan === 'free') return <strong>Gratis</strong>
  if (item.plan === 'trial' && Number(item.amount) === 0) return <strong>Gratis</strong>
  return <><strong>{money(item.amount, item.currency)}</strong><small>{item.plan === 'trial' ? 'Después de la prueba' : item.plan === 'one_off' ? 'Pago único' : frequencies[item.frequency]}</small></>
}

function Subscriptions({ items, view, query, setQuery, filter, setFilter, onEdit, onAdd, loading, unavailable }) {
  const title = view === 'upcoming' ? 'Próximos vencimientos' : 'Mis suscripciones'
  return (
    <section className="panel subscriptions" aria-labelledby="items-heading">
      <div className="panel-heading">
        <h2 id="items-heading">{title}</h2>
        {!loading && !unavailable && <span className="result-count">{items.length} {items.length === 1 ? 'servicio' : 'servicios'}</span>}
      </div>
      <div className="table-tools">
        <label className="search"><Search size={17} /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar servicio…" aria-label="Buscar servicio" /></label>
        <label className="filter"><ListFilter size={17} /><select value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filtrar por plan">
          <option value="all">Todos los planes</option>
          <option value="active-trials">Pruebas activas</option>
          {Object.entries(plans).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
        </select></label>
      </div>
      {items.length ? (
        <table className="service-table">
          <thead><tr><th scope="col">Servicio</th><th scope="col">Vencimiento</th><th scope="col">Importe</th><th scope="col">Estado</th><th scope="col"><span className="visually-hidden">Editar</span></th></tr></thead>
          <tbody>{items.map((item) => (
            <tr key={item.id}>
              <td className="service-cell"><div className="service-name"><ServiceIcon item={item} /><span><strong title={item.name}>{item.name}</strong><small>{item.category}</small></span></div></td>
              <td className="date-cell">{item.due ? <time dateTime={item.due}>{formatDate(item.due)}</time> : '—'}</td>
              <td className="amount-cell"><Amount item={item} /></td>
              <td className="state-cell"><span className={'badge ' + item.tone}><i />{item.label}</span></td>
              <td className="action-cell"><button className="icon-button" type="button" onClick={() => onEdit(item)} aria-label={'Editar ' + item.name}><Pencil size={16} /></button></td>
            </tr>
          ))}</tbody>
        </table>
      ) : (
        <div className="empty">
          <span className="empty-icon"><Layers3 size={23} /></span>
          <strong>{loading ? 'Cargando tus suscripciones…' : unavailable ? 'Suscripciones no disponibles' : query || filter !== 'all' ? 'Sin coincidencias' : view === 'upcoming' ? 'No hay vencimientos próximos' : 'Tu lista está vacía'}</strong>
          {!loading && !unavailable && <span>{query || filter !== 'all' ? 'Prueba otra búsqueda o cambia el filtro.' : view === 'upcoming' ? 'Aquí aparecerán las fechas futuras de tus servicios.' : 'Agrega el primer servicio para llevar el control.'}</span>}
          {!loading && !unavailable && !query && filter === 'all' && view !== 'upcoming' && <button type="button" className="button secondary" onClick={onAdd}><Plus size={17} /> Agregar servicio</button>}
        </div>
      )}
    </section>
  )
}

function Upcoming({ upcoming, onView, onEdit }) {
  const shortlist = upcoming.slice(0, 4)
  return (
    <section className="panel upcoming" aria-labelledby="upcoming-heading">
      <div className="panel-heading"><h2 id="upcoming-heading">Lo que viene</h2><span className="upcoming-icon"><CalendarDays size={18} aria-hidden="true" /></span></div>
      {shortlist.length ? (
        <ol className="timeline">{shortlist.map((item) => (
          <li key={item.id}><button type="button" onClick={() => onEdit(item)}>
            <time className={'mini-date' + (item.remaining <= 7 ? ' near' : '')} dateTime={item.due}>
              <strong>{item.due.slice(-2)}</strong><span>{formatDate(item.due, { month: 'short' }).replace('.', '')}</span><span className="visually-hidden"> {item.due.slice(0, 4)}</span>
            </time>
            <span className="upcoming-info"><strong title={item.name}>{item.name}</strong><small>{item.plan === 'trial' ? 'Fin de prueba' : item.plan === 'paid' ? 'Renovación' : 'Vencimiento'} · {item.remaining === 0 ? 'Hoy' : item.remaining === 1 ? 'Mañana' : `En ${item.remaining} días`}</small></span>
            <ChevronRight className="upcoming-chevron" size={15} aria-hidden="true" />
          </button></li>
        ))}</ol>
      ) : <p className="no-upcoming">Por ahora no hay vencimientos programados.</p>}
      <button className="upcoming-footer" type="button" onClick={() => onView('upcoming')}>Ver calendario <ArrowRight size={16} /></button>
    </section>
  )
}

function Dialog({ children, onClose, heading }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    const previouslyFocused = document.activeElement
    dialog.showModal()
    dialog.querySelector('[data-initial-focus]')?.focus()
    return () => {
      dialog.close()
      if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) previouslyFocused.focus()
    }
  }, [])

  return <dialog ref={ref} className="dialog" aria-labelledby="dialog-heading" onCancel={(event) => { event.preventDefault(); onClose() }}>
    <div className="dialog-top"><h2 id="dialog-heading">{heading}</h2><button type="button" className="icon-button" aria-label="Cerrar" onClick={onClose}><X size={21} /></button></div>
    {children}
  </dialog>
}

function InstallApp() {
  const [installed, setInstalled] = useState(isInstalled)
  const [busy, setBusy] = useState(false)
  const [showGuide, setShowGuide] = useState(false)

  useEffect(() => {
    const displayMode = window.matchMedia('(display-mode: standalone)')
    const sync = () => setInstalled(isInstalled())
    sync()
    displayMode.addEventListener('change', sync)
    window.addEventListener('appinstalled', sync)
    return () => {
      displayMode.removeEventListener('change', sync)
      window.removeEventListener('appinstalled', sync)
    }
  }, [])

  async function install() {
    if (busy) return
    setBusy(true)
    const prompted = await requestInstallation()
    setBusy(false)
    setInstalled(isInstalled())
    if (!prompted) setShowGuide(true)
  }

  if (installed) return null

  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  const android = /Android/.test(navigator.userAgent)

  return <>
    <button type="button" className="button secondary install-button" aria-haspopup="dialog" aria-disabled={busy || undefined} onClick={install}>
      <Download size={15} aria-hidden="true" /> Instalar app
    </button>
    {showGuide && <Dialog heading="Instalar Ciclo" onClose={() => setShowGuide(false)}>
      {ios ? <ol className="install-steps">
        <li>Abre Ciclo en Safari y toca <strong>Compartir</strong>. Si hace falta, búscalo en el menú de página.</li>
        <li>Elige <strong>Agregar a pantalla de inicio</strong> («Agregar a Inicio» en algunas versiones).</li>
        <li>Si ves <strong>Abrir como app web</strong>, actívalo. Toca <strong>Agregar</strong>.</li>
      </ol> : android ? <ol className="install-steps">
        <li>Abre Ciclo en Chrome y toca <strong>Más</strong> (⋮).</li>
        <li>Elige <strong>Agregar a pantalla de inicio</strong> y luego <strong>Instalar app</strong>. En algunas versiones, la opción aparece como <strong>Instalar y crear acceso directo</strong>.</li>
      </ol> : <ul className="install-steps">
        <li>En <strong>Chrome o Edge</strong>, busca la opción de instalar en la barra de direcciones o en el menú del navegador.</li>
        <li>En <strong>Safari para Mac</strong>, abre <strong>Archivo</strong> y elige <strong>Añadir al Dock</strong>.</li>
      </ul>}
      <div className="dialog-actions"><button className="button primary" type="button" onClick={() => setShowGuide(false)}>Entendido</button></div>
    </Dialog>}
  </>
}

function Editor({ item, today, onClose, save, remove, onResult }) {
  const [fields, setFields] = useState(() => item ? {
    name: item.name, category: item.category, plan: item.plan, amount: item.amount, currency: item.currency,
    frequency: item.frequency, start_date: item.start_date, renewal_date: item.renewal_date ?? '', notes: item.notes,
  } : defaultItem(today))
  const [customDate, setCustomDate] = useState(Boolean(item))
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const isFree = fields.plan === 'free'
  const isTrial = fields.plan === 'trial'
  const isRecurring = fields.plan === 'paid' || isTrial

  function change(event) {
    const { name, value } = event.target
    if (name === 'renewal_date') setCustomDate(true)
    if (name === 'plan') setCustomDate(false)
    setFields((previous) => {
      const next = { ...previous, [name]: value }
      if (name === 'plan') {
        if (value === 'trial' || value === 'free') next.amount = ''
        next.frequency = value === 'paid' || value === 'trial' ? 'monthly' : 'manual'
      }
      if (/^\d{4}-\d{2}-\d{2}$/.test(next.start_date) && (name === 'plan' || (!customDate && ['start_date', 'frequency'].includes(name)))) {
        const months = next.plan === 'trial' ? 1 : ({ monthly: 1, quarterly: 3, yearly: 12 }[next.frequency] ?? 0)
        next.renewal_date = addMonths(next.start_date, months)
      }
      return next
    })
  }

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    if (!fields.name.trim()) return setError('Escribe el nombre del servicio.')
    setError('')
    setBusy(true)
    try {
      const warning = await save(item?.id, {
        ...fields,
        name: fields.name.trim(),
        amount: isFree ? 0 : Number(fields.amount || 0),
        renewal_date: isFree ? null : fields.renewal_date,
      })
      onResult(warning || (item ? 'Cambios guardados.' : 'Suscripción agregada.'))
    } catch {
      setError('No se pudo guardar la suscripción. Intenta de nuevo.')
      setBusy(false)
    }
  }

  async function deleteItem() {
    if (busy) return
    setError('')
    setBusy(true)
    try {
      const warning = await remove(item.id)
      onResult(warning || 'Suscripción eliminada.')
    } catch {
      setError('No se pudo eliminar la suscripción. Intenta de nuevo.')
      setBusy(false)
    }
  }

  return (
    <Dialog onClose={() => { if (!busy) onClose() }} heading={confirmDelete ? 'Eliminar suscripción' : item ? 'Editar suscripción' : 'Nueva suscripción'}>
      {confirmDelete ? <div className="delete-confirm">
        <p>Se eliminará <strong>{item.name}</strong> de tu lista. Esta acción es permanente.</p>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="dialog-actions"><button type="button" className="button secondary" disabled={busy} onClick={() => { setConfirmDelete(false); setError('') }}><ArrowLeft size={17} /> Volver</button><button type="button" className="button danger" onClick={deleteItem} disabled={busy}><Trash2 size={17} /> Eliminar</button></div>
      </div> : <form onSubmit={submit} className="editor">
        <p className="dialog-description">Agrega cuánto pagas y cuándo termina o se renueva.</p>
        <div className="form-grid">
          <label className="wide">Servicio<input name="name" data-initial-focus required maxLength={80} value={fields.name} onChange={change} placeholder="Ej. Spotify Premium" /></label>
          <label>Plan<select name="plan" value={fields.plan} onChange={change}>{Object.entries(plans).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>
          <label>Categoría<select name="category" value={fields.category} onChange={change}>{categories.map((value) => <option key={value}>{value}</option>)}</select></label>
          {!isFree && <>
            <label>{isTrial ? 'Importe después de la prueba' : 'Importe'}<input name="amount" type="number" min="0" max="9999999999.99" step="0.01" inputMode="decimal" required={!isTrial} value={fields.amount} onChange={change} placeholder="0.00" /></label>
            <label>Moneda<select name="currency" value={fields.currency} onChange={change}>{currencies.map((value) => <option key={value}>{value}</option>)}</select></label>
          </>}
          {isRecurring && <label className="wide">Frecuencia de cobro<select name="frequency" value={fields.frequency} onChange={change}>{Object.entries(frequencies).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>}
          <label>Fecha de inicio<input name="start_date" type="date" required min="1900-01-01" max="9998-12-31" value={fields.start_date} onChange={change} /></label>
          {!isFree && <label>{isTrial ? 'Fin de la prueba' : fields.plan === 'one_off' ? 'Fecha de vencimiento' : 'Primera renovación'}<input name="renewal_date" type="date" required min={fields.start_date} max="9999-12-31" value={fields.renewal_date} onChange={change} /></label>}
          {isTrial && <div className="form-hint wide"><Sparkles size={16} /> Por defecto, la prueba dura un mes calendario.</div>}
          <label className="wide">Notas <span className="optional">(opcional)</span><textarea name="notes" rows={2} maxLength={500} value={fields.notes} onChange={change} placeholder="Detalles que quieras recordar" /></label>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="dialog-actions">
          {item && <button type="button" className="text-danger" onClick={() => { setConfirmDelete(true); setError('') }} disabled={busy}><Trash2 size={17} /> Eliminar</button>}
          <button type="button" className="button secondary" onClick={onClose} disabled={busy}>Cancelar</button>
          <button type="submit" className="button primary" disabled={busy}>{busy ? 'Guardando…' : 'Guardar'}</button>
        </div>
      </form>}
    </Dialog>
  )
}

function Help({ demoMode, onClose }) {
  return <Dialog heading="Cómo funciona Ciclo" onClose={onClose}><div className="help-content">
    <p><CalendarDays size={19} /><span><strong>Vencimientos</strong> Las renovaciones recurrentes avanzan según su frecuencia. El calendario reúne las fechas futuras.</span></p>
    <p><Sparkles size={19} /><span><strong>Pruebas gratuitas</strong> La fecha de fin empieza a un mes calendario. Puedes cambiarla o editar el plan cuando termine.</span></p>
    <p><LockKeyhole size={19} /><span><strong>{demoMode ? 'Modo local' : 'Cuenta privada'}</strong> {demoMode ? 'Los cambios quedan en este navegador.' : 'Tu lista se sincroniza con la cuenta asociada a tu correo y solo tú puedes acceder a ella.'}</span></p>
    <div className="dialog-actions"><button type="button" className="button primary" onClick={onClose}>Entendido</button></div>
  </div></Dialog>
}

function Login({ store, appearance }) {
  const [error, setError] = useState(() => {
    const { search, hash } = window.location
    const parameters = [search, hash].map((value) => new URLSearchParams(value.slice(1)))
    if (parameters.some((params) => params.get('error_code') === 'otp_expired')) {
      return 'El enlace caducó o ya se usó. Solicita uno nuevo.'
    }
    if (parameters.some((params) => params.has('error') || params.has('error_code') || params.has('error_description'))) {
      return 'No se pudo abrir el enlace. Solicita uno nuevo.'
    }
    return ''
  })
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)

  async function signIn(event) {
    event.preventDefault()
    if (busy) return
    const email = new FormData(event.currentTarget).get('email').trim()
    setBusy(true)
    setError('')
    setSent(false)
    try {
      await store.signIn(email)
      setSent(true)
    } catch (error) {
      const rateLimited = error?.status === 429 || ['over_email_send_rate_limit', 'over_request_rate_limit'].includes(error?.code)
      setError(rateLimited
        ? 'Se alcanzó el límite de envíos. Espera un momento antes de volver a intentarlo.'
        : 'No se pudo solicitar el enlace. Revisa el correo e inténtalo de nuevo.')
    } finally {
      setBusy(false)
    }
  }

  return <main className="login-page">
    <header className="login-header"><Brand /><div className="toolbar-actions"><InstallApp /><ThemeToggle {...appearance} /></div></header>
    <div className="login-layout"><div className="login-visual" aria-hidden="true"><CycleArt intro /></div>
    <section className="login-card" aria-labelledby="login-title">
    <div className="login-symbol"><LockKeyhole size={19} strokeWidth={1.75} aria-hidden="true" /></div>
    <h1 id="login-title">Tus suscripciones, a mano.</h1>
    <p>Solicita un enlace por correo para acceder a tus pagos, pruebas y vencimientos.</p>
    {store.configurationError ? <p className="form-error" role="alert">{store.configurationError}</p> : store.loading
      ? <p role="status">Conectando con tu cuenta…</p>
      : <form className="form-grid login-form" onSubmit={signIn}>
        <label htmlFor="login-email">Correo electrónico
          <input id="login-email" name="email" type="email" autoComplete="email" required readOnly={busy} onChange={() => setSent(false)} />
        </label>
        <button className="button primary" type="submit" disabled={busy}>
          {busy ? 'Enviando…' : 'Enviar enlace'} <ArrowRight size={18} aria-hidden="true" />
        </button>
      </form>}
    <div className="login-status" role="status">{sent && <p>Solicitud recibida. Revisa tu bandeja de entrada y el correo no deseado. Si recibiste varios enlaces, abre el más reciente.</p>}</div>
    {error && <p className="form-error" role="alert">{error}</p>}
    </section></div>
  </main>
}

export default function App() {
  const store = useSubscriptions()
  const appearance = useTheme()
  const [view, setView] = useState('home')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [editor, setEditor] = useState(null)
  const [help, setHelp] = useState(false)
  const [notice, setNotice] = useState('')
  const [today, setToday] = useState(dateKey)
  const owner = store.session?.user?.id

  useEffect(() => {
    if (!notice) return
    const timeout = setTimeout(() => setNotice(''), 4500)
    return () => clearTimeout(timeout)
  }, [notice])

  useEffect(() => {
    const updateDate = () => setToday(dateKey())
    const interval = setInterval(updateDate, 60_000)
    window.addEventListener('focus', updateDate)
    return () => {
      clearInterval(interval)
      window.removeEventListener('focus', updateDate)
    }
  }, [])

  useEffect(() => {
    setEditor(null)
    setHelp(false)
    setNotice('')
  }, [owner])

  if (!store.demoMode && !owner) return <Login store={store} appearance={appearance} />

  const items = store.items.map((item) => ({ ...item, ...describe(item, today) }))
  const upcoming = items.filter((item) => item.remaining >= 0 && item.due).sort((a, b) => a.remaining - b.remaining)
  const search = query.trim().toLocaleLowerCase('es')
  const shown = (view === 'upcoming' ? upcoming : items).filter((item) =>
    (filter === 'all' || item.plan === filter || (filter === 'active-trials' && item.tone === 'trial')) &&
    (item.name.toLocaleLowerCase('es').includes(search) || item.category.toLocaleLowerCase('es').includes(search)))

  function changeView(next) {
    setView(next)
    setQuery('')
    setFilter('all')
    window.scrollTo(0, 0)
  }

  async function signOut() {
    try {
      await store.signOut()
      changeView('home')
    } catch {
      setNotice('No se pudo cerrar sesión. Intenta de nuevo.')
    }
  }

  const openAdd = () => setEditor({})
  const openEdit = (item) => setEditor({ item })
  const title = { home: 'Resumen', items: 'Suscripciones', upcoming: 'Vencimientos' }[view]
  const description = {
    home: 'Tu gasto recurrente y las próximas fechas de cobro.',
    items: 'Revisa tus planes de pago y tus pruebas gratuitas.',
    upcoming: 'Consulta tus renovaciones y el fin de tus pruebas por fecha.',
  }[view]

  return (
    <div className="shell">
      <Sidebar view={view} onView={changeView} demoMode={store.demoMode} session={store.session} signOut={signOut} onHelp={() => setHelp(true)} />
      <main className="main">
        <div className="topline">
          <span><CalendarDays size={15} /><time dateTime={today}>{formatDate(today, { weekday: 'long', day: 'numeric', month: 'long' })}</time></span>
          <div className="toolbar-actions">
            <span className="sync-indicator">{store.demoMode ? <Database size={14} /> : store.error ? <CloudOff size={15} /> : <Cloud size={15} />}{store.demoMode ? 'Modo local' : store.error ? 'Sin conexión' : store.loading ? 'Sincronizando…' : 'Sincronizado'}</span>
            <InstallApp />
            <ThemeToggle {...appearance} />
          </div>
        </div>
        <header className="page-header">
          <div><h1>{title}</h1><p>{description}</p></div>
          <button type="button" className="button primary add-button" onClick={openAdd} disabled={store.loading}><Plus size={19} /> Nueva suscripción</button>
        </header>
        {store.error && <div className="load-error" role="alert">{store.error} <button type="button" onClick={store.refresh}>Reintentar</button></div>}
        {view === 'home' && <Overview items={items} upcoming={upcoming} today={today} onView={changeView} onTrials={() => { changeView('items'); setFilter('active-trials') }} />}
        {view === 'upcoming' && <div className="schedule">
          <Calendar items={items} today={today} onEdit={openEdit} loading={store.loading} unavailable={Boolean(store.error)} />
          <Globe />
        </div>}
        <div className={'content-grid' + (view === 'home' ? ' home-grid' : '')}>
          <Subscriptions items={shown} view={view} query={query} setQuery={setQuery} filter={filter} setFilter={setFilter} onEdit={openEdit} onAdd={openAdd} loading={store.loading} unavailable={Boolean(store.error)} />
          {view === 'home' && <Upcoming upcoming={upcoming} onView={changeView} onEdit={openEdit} />}
        </div>
      </main>
      {editor && <Editor item={editor.item} today={today} onClose={() => setEditor(null)} save={store.save} remove={store.remove} onResult={(message) => { setEditor(null); setNotice(message) }} />}
      {help && <Help demoMode={store.demoMode} onClose={() => setHelp(false)} />}
      <div className="toast-region" role="status">{notice && <div className="toast">{notice}</div>}</div>
    </div>
  )
}
