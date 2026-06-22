import { useState, useMemo } from 'react'
import { useNotion } from './hooks/useNotion'
import { getCurrentMonthName } from './config'
import { computeStats } from './utils/helpers'

import Header from './components/Header'
import StatsCards from './components/StatsCards'
import Calendar from './components/Calendar'
import Sidebar from './components/Sidebar'
import ClientCards from './components/ClientCards'
import TasksTable from './components/TasksTable'
import TaskDetailModal from './components/TaskDetailModal'
import ClientDetailPanel from './components/ClientDetailPanel'

// ──────────────────────────────────────────────────────────────────────────────
//  Pantalla de carga inicial
// ──────────────────────────────────────────────────────────────────────────────
function LoadingScreen() {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center">
      <div className="text-center">
        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center text-white text-xl font-bold mx-auto mb-4"
          style={{ background: '#534AB7' }}
        >
          A
        </div>
        <p className="text-sm text-text-secondary animate-pulse-soft">Cargando dashboard…</p>
      </div>
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
//  Pantalla de error de conexión
// ──────────────────────────────────────────────────────────────────────────────
function ErrorScreen({ error, onRetry }) {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-6">
      <div className="card p-8 max-w-md w-full text-center">
        <div className="w-12 h-12 rounded-full bg-danger-light flex items-center justify-center mx-auto mb-4">
          <svg className="w-6 h-6" style={{ color: '#E24B4A' }} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h2 className="text-base font-semibold text-text-primary mb-2">Error de conexión</h2>
        <p className="text-sm text-text-secondary mb-1">No se pudo conectar con el backend.</p>
        <p className="text-xs text-text-muted mb-4 font-mono break-all">{error}</p>
        <div className="text-xs text-text-secondary text-left bg-bg rounded-xl p-3 mb-4 space-y-1">
          <p className="font-medium">Verificar:</p>
          <p>1. El backend está corriendo (<code>npm run dev</code> en /backend)</p>
          <p>2. El archivo .env tiene el NOTION_TOKEN</p>
          <p>3. La integración Notion tiene acceso a las bases de datos</p>
        </div>
        <button
          onClick={onRetry}
          className="w-full py-2 rounded-xl text-sm font-medium text-white transition-opacity hover:opacity-90"
          style={{ background: '#534AB7' }}
        >
          Reintentar
        </button>
      </div>
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
//  App principal
// ──────────────────────────────────────────────────────────────────────────────
export default function App() {
  const { tasks, clients, designerMap, loading, updating, error, lastUpdated, connected, refresh, updateTask } = useNotion()

  const [selectedTask, setSelectedTask] = useState(null)
  const [selectedClient, setSelectedClient] = useState(null)
  const [calendarMonth, setCalendarMonth] = useState(new Date())
  const [tableFilter, setTableFilter] = useState({})

  // ── Mapa cliente id → objeto cliente
  const clientMap = useMemo(() => {
    return clients.reduce((acc, c) => {
      acc[c.id] = c
      return acc
    }, {})
  }, [clients])

  // ── Stats
  const mesActual = getCurrentMonthName()
  const stats = useMemo(() => ({
    ...computeStats(tasks, mesActual),
    mesActual,
  }), [tasks, mesActual])

  // ── Filtro rápido desde stats cards
  const handleQuickFilter = (filter) => {
    if (filter === 'all_active') {
      setTableFilter({})
    } else if (filter === 'validacion_cliente') {
      setTableFilter({ estado: 'Validación cliente' })
    } else if (filter === 'brief') {
      setTableFilter({ estado: 'Brief' })
    } else if (filter === 'publicado_mes') {
      setTableFilter({ estado: 'Publicado', mes: mesActual })
    }
    // Scroll a la tabla
    setTimeout(() => {
      document.getElementById('tasks-table')?.scrollIntoView({ behavior: 'smooth' })
    }, 100)
  }

  // ── Loading/Error states
  if (loading) return <LoadingScreen />
  if (error && !connected) return <ErrorScreen error={error} onRetry={refresh} />

  return (
    <div className="min-h-screen bg-bg">
      {/* Header fijo */}
      <Header
        updating={updating}
        connected={connected}
        lastUpdated={lastUpdated}
        onRefresh={refresh}
      />

      {/* Contenido principal */}
      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6 space-y-6">

        {/* Error suave (mientras hay datos en cache) */}
        {error && connected && (
          <div
            className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm"
            style={{ background: '#FEF3E2', color: '#BA7517' }}
          >
            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            Última actualización falló. Mostrando datos en cache. {error}
          </div>
        )}

        {/* Stats */}
        <StatsCards stats={stats} onFilterChange={handleQuickFilter} />

        {/* Layout principal: Calendario + Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Calendar
              tasks={tasks}
              currentMonth={calendarMonth}
              clientMap={clientMap}
              onSelectTask={setSelectedTask}
              onMonthChange={setCalendarMonth}
            />
          </div>
          <div className="lg:col-span-1">
            <Sidebar
              tasks={tasks}
              clientMap={clientMap}
              designerMap={designerMap}
              onSelectTask={setSelectedTask}
              onUpdateTask={updateTask}
            />
          </div>
        </div>

        {/* Cards de clientes */}
        <ClientCards
          clients={clients}
          tasks={tasks}
          designerMap={designerMap}
          onSelectClient={setSelectedClient}
        />

        {/* Tabla de tareas */}
        <div id="tasks-table">
          <TasksTable
            tasks={tasks}
            clients={clients}
            clientMap={clientMap}
            designerMap={designerMap}
            onSelectTask={setSelectedTask}
            initialFilter={tableFilter}
          />
        </div>

      </main>

      {/* Modal de detalle de tarea */}
      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          clientMap={clientMap}
          designerMap={designerMap}
          onClose={() => setSelectedTask(null)}
          onUpdate={async (id, updates) => {
            const updated = await updateTask(id, updates)
            if (updated) setSelectedTask(updated)
          }}
        />
      )}

      {/* Panel de detalle de cliente */}
      {selectedClient && (
        <ClientDetailPanel
          client={selectedClient}
          tasks={tasks}
          designerMap={designerMap}
          onClose={() => setSelectedClient(null)}
          onSelectTask={(task) => {
            setSelectedClient(null)
            setSelectedTask(task)
          }}
        />
      )}
    </div>
  )
}
