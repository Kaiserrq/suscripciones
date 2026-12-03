import { useEffect, useRef, useState } from 'react'
import {
  ArrowDownRight, ArrowLeft, ArrowRight, CalendarDays, CalendarClock, ChevronRight, CircleHelp,
  Cloud, CloudOff, CreditCard, Database, Figma, GraduationCap, HardDrive, Layers3, LayoutDashboard,
  ListFilter, LockKeyhole, LogOut, Music2, Pencil, Plus, Repeat2, Search, Sparkles, Trash2, Wallet, X,
} from 'lucide-react'
import {
  addMonths, categories, currencies, dateKey, defaultItem, describe, formatDate, frequencies, money,
  monthlyTotals, plans,
} from './data'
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
          <div className="profile-copy"><strong>{demoMode ? 'Modo demo' : 'Mi cuenta'}</strong><span title={session?.user?.email}>{demoMode ? 'Guardado en este navegador' : session?.user?.email}</span></div>
          {!demoMode && <button className="icon-button sign-out" aria-label="Cerrar sesión" type="button" onClick={signOut}><LogOut size={17} /></button>}
        </div>
      </div>
    </aside>
  )
}

function Orbit({ today }) {
  return (
    <div className="orbit" aria-hidden="true">
      <div className="orbit-ring ring-outer" /><div className="orbit-ring ring-middle" /><div className="orbit-ring ring-inner" />
      <span className="orbit-dot dot-one" /><span className="orbit-dot dot-two" /><span className="orbit-dot dot-three" />
      <div className="orbit-axis" />
      <div className="orbit-chip orbit-wallet"><Wallet size={18} strokeWidth={1.5} /></div>
      <div className="orbit-chip orbit-repeat"><Repeat2 size={18} strokeWidth={1.7} /></div>
      <div className="orbit-calendar"><CalendarDays size={19} strokeWidth={1.6} /><strong>{today.slice(-2)}</strong><span>{formatDate(today, { month: 'short' }).replace('.', '')}</span></div>
    </div>
  )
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
        <Orbit today={today} />
        <div className="spending-content">
          <div className="spending-label"><span className="spending-icon"><Wallet size={17} /></span> Gasto mensual estimado</div>
          <div className="total">{money(amount, selectedCurrency)}</div>
          {totals.length > 1
            ? <div className="currency-switch" aria-label="Moneda">{totals.map(([code]) => <button key={code} type="button" aria-pressed={selectedCurrency === code} onClick={() => setCurrency(code)}>{code}</button>)}</div>
            : <div className="spending-period">{selectedCurrency} <span /> Suscripciones recurrentes</div>}
        </div>
      </article>
      <button type="button" className="metric" onClick={() => onView('upcoming')}>
        <span className="metric-top"><span className="metric-icon due-icon"><CalendarClock size={19} /></span><ArrowDownRight className="metric-arrow" size={18} /></span>
        <strong>{dueCount}</strong><span className="metric-label">Vencen pronto</span><span className="metric-sub">En los siguientes 30 días</span>
      </button>
      <button type="button" className="metric" onClick={onTrials}>
        <span className="metric-top"><span className="metric-icon trial-icon"><Sparkles size={19} /></span><ArrowDownRight className="metric-arrow" size={18} /></span>
        <strong>{trialCount}</strong><span className="metric-label">Pruebas activas</span><span className="metric-sub">Aún en periodo gratuito</span>
      </button>
    </section>
  )
}

function Amount({ item }) {
  if (item.plan === 'free') return <strong>Gratis</strong>
  if (item.plan === 'trial' && Number(item.amount) === 0) return <strong>Gratis</strong>
  return <><strong>{money(item.amount, item.currency)}</strong><small>{item.plan === 'trial' ? 'Después de la prueba' : item.plan === 'one_off' ? 'Pago único' : frequencies[item.frequency]}</small></>
}

function Subscriptions({ items, view, query, setQuery, filter, setFilter, onEdit, onAdd, loading, unavailable }) {
  const title = view === 'upcoming' ? 'Calendario de vencimientos' : 'Mis suscripciones'
  return (
    <section className="panel subscriptions" aria-labelledby="items-heading">
      <div className="panel-heading">
        <div><h2 id="items-heading">{title}</h2><p>{view === 'upcoming' ? 'Fechas futuras, en orden de vencimiento.' : 'Todos tus servicios en un solo lugar.'}</p></div>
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
      <div className="panel-heading"><span className="upcoming-icon"><CalendarDays size={19} /></span><div><h2 id="upcoming-heading">Lo que viene</h2><p>Próximos vencimientos</p></div></div>
      {shortlist.length ? (
        <ol>{shortlist.map((item) => (
          <li key={item.id}><button type="button" onClick={() => onEdit(item)}>
            <time className={'mini-date' + (item.remaining <= 7 ? ' near' : '')} dateTime={item.due}>
              <strong>{item.due.slice(-2)}</strong><span>{formatDate(item.due, { month: 'short' }).replace('.', '')}</span>
            </time>
            <span className="upcoming-info"><strong title={item.name}>{item.name}</strong><small>{item.plan === 'trial' ? 'Fin de prueba' : item.plan === 'paid' ? 'Renovación' : 'Vencimiento'}</small></span>
            <ChevronRight className="upcoming-chevron" size={15} />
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
    <p><LockKeyhole size={19} /><span><strong>{demoMode ? 'Modo demo' : 'Cuenta privada'}</strong> {demoMode ? 'Los cambios quedan en este navegador.' : 'Tu lista se sincroniza con la cuenta asociada a tu correo y solo tú puedes acceder a ella.'}</span></p>
    <div className="dialog-actions"><button type="button" className="button primary" onClick={onClose}>Entendido</button></div>
  </div></Dialog>
}

function Login({ store }) {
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

  return <main className="login-page"><section className="login-card">
    <Brand />
    <div className="login-symbol"><LockKeyhole size={30} strokeWidth={1.7} /></div>
    <h1>Tus suscripciones, a mano.</h1>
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
  </section></main>
}

export default function App() {
  const store = useSubscriptions()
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

  if (!store.demoMode && !owner) return <Login store={store} />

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
    home: 'Controla tus pagos, renovaciones y pruebas gratuitas.',
    items: 'Organiza tus servicios y lleva el registro de cada plan.',
    upcoming: 'Consulta las próximas renovaciones y fechas de vencimiento.',
  }[view]

  return (
    <div className="shell">
      <Sidebar view={view} onView={changeView} demoMode={store.demoMode} session={store.session} signOut={signOut} onHelp={() => setHelp(true)} />
      <main className="main">
        <div className="topline">
          <span><CalendarDays size={15} /><time dateTime={today}>{formatDate(today, { weekday: 'long', day: 'numeric', month: 'long' })}</time></span>
          <span className="sync-indicator">{store.demoMode ? <Database size={14} /> : <Cloud size={15} />}{store.demoMode ? 'Datos de ejemplo' : store.error ? 'Sin conexión' : store.loading ? 'Sincronizando…' : 'Sincronizado'}</span>
        </div>
        <header className="page-header">
          <div><h1>{title}</h1><p>{description}</p></div>
          <button type="button" className="button primary add-button" onClick={openAdd} disabled={store.loading}><Plus size={19} /> Nueva suscripción</button>
        </header>
        {store.error && <div className="load-error" role="alert">{store.error} <button type="button" onClick={store.refresh}>Reintentar</button></div>}
        {view === 'home' && <Overview items={items} upcoming={upcoming} today={today} onView={changeView} onTrials={() => { changeView('items'); setFilter('active-trials') }} />}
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
