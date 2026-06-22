import { useState, useEffect, useCallback, useRef } from 'react'

const API_BASE = '/api'
const POLL_INTERVAL = 60_000 // 60 segundos

// ──────────────────────────────────────────────────────────────────────────────
//  Hook principal: carga tareas + clientes + diseñadores desde el backend
// ──────────────────────────────────────────────────────────────────────────────
export function useNotion() {
  const [tasks, setTasks] = useState([])
  const [clients, setClients] = useState([])
  const [designerMap, setDesignerMap] = useState({}) // { notionPageId: 'Nombre' }
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [error, setError] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)
  const [connected, setConnected] = useState(false)

  const pollingRef = useRef(null)

  // ── Fetch tareas
  const fetchTasks = useCallback(async (forceRefresh = false) => {
    try {
      const res = await fetch(`${API_BASE}/tareas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ force_refresh: forceRefresh }),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const json = await res.json()
      return json.data || []
    } catch (err) {
      console.error('fetchTasks error:', err)
      throw err
    }
  }, [])

  // ── Fetch clientes
  const fetchClients = useCallback(async (forceRefresh = false) => {
    try {
      const res = await fetch(`${API_BASE}/clientes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ force_refresh: forceRefresh }),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const json = await res.json()
      return json.data || []
    } catch (err) {
      console.error('fetchClients error:', err)
      throw err
    }
  }, [])

  // ── Resolver IDs de diseñadores → nombres
  const resolveDesigners = useCallback(async (tasksList) => {
    const ids = [...new Set(tasksList.flatMap(t => t.disenadores))]
    if (ids.length === 0) return {}
    try {
      const res = await fetch(`${API_BASE}/resolve-pages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids }),
      })
      if (!res.ok) return {}
      const json = await res.json()
      return json.data || {}
    } catch {
      return {}
    }
  }, [])

  // ── Carga completa
  const loadAll = useCallback(async (forceRefresh = false) => {
    setUpdating(true)
    setError(null)
    try {
      const [tasksList, clientsList] = await Promise.all([
        fetchTasks(forceRefresh),
        fetchClients(forceRefresh),
      ])
      setTasks(tasksList)
      setClients(clientsList)

      // Resolver diseñadores en paralelo (no bloquea UI)
      resolveDesigners(tasksList).then(map => setDesignerMap(map))

      setLastUpdated(new Date())
      setConnected(true)
    } catch (err) {
      setError(err.message)
      setConnected(false)
    } finally {
      setLoading(false)
      setUpdating(false)
    }
  }, [fetchTasks, fetchClients, resolveDesigners])

  // ── Refresh manual
  const refresh = useCallback(async () => {
    await fetch(`${API_BASE}/refresh`) // limpiar cache del servidor
    await loadAll(true)
  }, [loadAll])

  // ── Actualizar tarea en Notion
  const updateTask = useCallback(async (taskId, updates) => {
    setUpdating(true)
    try {
      const res = await fetch(`${API_BASE}/tareas/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const json = await res.json()
      // Actualizar localmente sin esperar el polling
      if (json.data) {
        setTasks(prev => prev.map(t => t.id === taskId ? { ...t, ...json.data } : t))
      }
      return json.data
    } catch (err) {
      console.error('updateTask error:', err)
      setError(err.message)
      return null
    } finally {
      setUpdating(false)
    }
  }, [])

  // ── Carga inicial + polling
  useEffect(() => {
    loadAll()
    pollingRef.current = setInterval(() => loadAll(), POLL_INTERVAL)
    return () => clearInterval(pollingRef.current)
  }, [loadAll])

  return {
    tasks,
    clients,
    designerMap,
    loading,
    updating,
    error,
    lastUpdated,
    connected,
    refresh,
    updateTask,
  }
}
