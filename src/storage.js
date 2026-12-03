import { useEffect, useRef, useState } from 'react'
import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
let client = null
let configurationError = ''

if (url || key) {
  if (!url || !key) {
    configurationError = 'Completa las dos variables de Supabase para activar la sincronización.'
  } else if (!key.startsWith('sb_publishable_')) {
    configurationError = 'Usa una clave publicable de Supabase que empiece con sb_publishable_.'
  } else {
    try {
      client = createClient(url, key)
    } catch {
      configurationError = 'Revisa la URL de Supabase en la configuración del sitio.'
    }
  }
}

const demoKey = 'ciclo-subscriptions-v1'
const demoMode = !url && !key
const legacySampleIds = new Set(['demo-0', 'demo-1', 'demo-2', 'demo-3', 'demo-4', 'demo-5'])

function readDemo() {
  try {
    const raw = localStorage.getItem(demoKey)
    const saved = raw ? JSON.parse(raw) : null
    if (Array.isArray(saved)) return saved.filter((item) => !legacySampleIds.has(item?.id))
  } catch {
    // The app can still work in memory when browser storage is blocked.
  }
  return []
}

export function useSubscriptions() {
  const [session, setSession] = useState(undefined)
  const [demo, setDemo] = useState(() => demoMode ? readDemo() : [])
  const [cloud, setCloud] = useState({ owner: '', items: [], pending: true, error: '' })
  const request = useRef(0)
  const currentOwner = useRef(undefined)
  const owner = session?.user?.id

  useEffect(() => {
    if (!client) return
    const { data } = client.auth.onAuthStateChange((_event, nextSession) => {
      currentOwner.current = nextSession?.user?.id
      setSession(nextSession)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  async function refresh(userId) {
    if (!userId || currentOwner.current !== userId) return
    const current = ++request.current
    const { data, error } = await client.from('subscriptions').select('*').eq('owner_id', userId).order('created_at')
    if (current !== request.current || currentOwner.current !== userId) return
    setCloud((previous) => ({
      owner: userId,
      items: error ? (previous.owner === userId ? previous.items : []) : data,
      pending: false,
      error: error ? 'No se pudieron cargar las suscripciones. Intenta de nuevo.' : '',
    }))
  }

  useEffect(() => {
    if (!owner) return
    const checkFocus = () => refresh(owner)
    checkFocus()
    window.addEventListener('focus', checkFocus)
    return () => {
      request.current++
      window.removeEventListener('focus', checkFocus)
    }
  }, [owner])

  function writeDemo(items) {
    try {
      localStorage.setItem(demoKey, JSON.stringify(items))
    } catch {
      setDemo(items)
      return 'Cambios guardados en esta sesión. El navegador bloqueó el almacenamiento local.'
    }
    setDemo(items)
    return ''
  }

  async function save(id, values) {
    if (demoMode) {
      return writeDemo(id
        ? demo.map((item) => item.id === id ? { ...item, ...values } : item)
        : [...demo, { id: crypto.randomUUID(), ...values }])
    }
    const response = await (id
      ? client.from('subscriptions').update(values).eq('id', id).eq('owner_id', owner)
      : client.from('subscriptions').insert(values)).select().single()
    if (response.error) throw response.error
    if (currentOwner.current !== owner) throw new Error('La cuenta cambió.')
    setCloud((previous) => previous.owner === owner ? {
      ...previous,
      items: id
        ? previous.items.map((item) => item.id === id ? response.data : item)
        : [...previous.items, response.data],
    } : previous)
    refresh(owner)
    return ''
  }

  async function remove(id) {
    if (demoMode) return writeDemo(demo.filter((item) => item.id !== id))
    const { error } = await client.from('subscriptions').delete().eq('id', id).eq('owner_id', owner).select('id').single()
    if (error) throw error
    if (currentOwner.current !== owner) throw new Error('La cuenta cambió.')
    setCloud((previous) => previous.owner === owner ? {
      ...previous, items: previous.items.filter((item) => item.id !== id),
    } : previous)
    refresh(owner)
    return ''
  }

  async function signIn(email) {
    const { error } = await client.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: new URL('/', window.location.origin).href },
    })
    if (error) throw error
  }

  async function signOut() {
    const { error } = await client.auth.signOut({ scope: 'local' })
    if (error) throw error
  }

  return {
    demoMode, configurationError, session,
    items: demoMode ? demo : cloud.owner === owner ? cloud.items : [],
    loading: Boolean(client && (session === undefined || (owner && (cloud.owner !== owner || cloud.pending)))),
    error: cloud.owner === owner ? cloud.error : '',
    refresh: () => refresh(owner), save, remove, signIn, signOut,
  }
}
