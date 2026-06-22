import { useEffect } from 'react'
import { getCurrentMonthName, getStatusConfig } from '../config'
import { formatDate, groupBy } from '../utils/helpers'

// ──────────────────────────────────────────────────────────────────────────────
//  Panel lateral deslizable con detalle de un cliente
// ──────────────────────────────────────────────────────────────────────────────

function TaskItem({ task, designerMap, onSelectTask }) {
  const cfg = getStatusConfig(task.estado)
  const designerName = task.disenadores.length > 0
    ? (designerMap[task.disenadores[0]] || '…')
    : '—'

  return (
    <div
      className="flex items-center gap-3 py-2.5 px-3 rounded-xl hover:bg-bg cursor-pointer transition-colors"
      onClick={() => onSelectTask(task)}
    >
      <div
        className="w-1.5 h-1.5 rounded-full flex-shrink-0 mt-0.5"
        style={{ background: cfg.bg }}
      />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-text-primary truncate">
          {task.nombre || 'Sin nombre'}
        </p>
        <p className="text-xs text-text-secondary mt-0.5">
          {designerName}
          {task.fechaPublicacion && ` · ${formatDate(task.fechaPublicacion)}`}
          {task.formato && ` · ${task.formato}`}
          {task.redes.length > 0 && ` · ${task.redes[0]}`}
        </p>
      </div>
      <span
        className="badge flex-shrink-0"
        style={{ background: cfg.bgLight, color: cfg.textDark }}
      >
        {cfg.label}
      </span>
    </div>
  )
}

export default function ClientDetailPanel({ client, tasks, designerMap, onClose, onSelectTask }) {
  const mesActual = getCurrentMonthName()

  // Cerrar con Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  const monthTasks = tasks.filter(t =>
    t.clientes.includes(client.id) && t.mes === mesActual
  )

  const published = monthTasks.filter(t => t.estado.includes('Publicado')).length
  const pct = monthTasks.length > 0 ? Math.round((published / monthTasks.length) * 100) : 0

  // Agrupar por Tanda
  const byTanda = groupBy(monthTasks, t => t.tanda || 'Sin tanda')
  const tandaOrder = ['Tanda 1', 'Tanda 2', 'Tanda 3', 'Tanda 4', 'Sin tanda']
  const sortedTandas = Object.keys(byTanda).sort(
    (a, b) => (tandaOrder.indexOf(a) ?? 99) - (tandaOrder.indexOf(b) ?? 99)
  )

  const initials = (client.nombre || '?').split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/20 z-40 animate-fade-in"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="fixed inset-y-0 right-0 w-full max-w-md bg-card shadow-modal z-50 flex flex-col animate-slide-in">
        {/* Header */}
        <div className="flex items-start gap-4 px-5 pt-5 pb-4 border-b border-border">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
            style={{ background: '#534AB7' }}
          >
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-base font-semibold text-text-primary leading-snug">{client.nombre}</h2>
            <p className="text-xs text-text-secondary mt-0.5">{mesActual}</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-text-secondary hover:bg-bg transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Stats rápidos */}
        <div className="px-5 py-4 border-b border-border">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-text-secondary">Progreso del mes</span>
            <span className="font-semibold text-text-primary">{published} / {monthTasks.length}</span>
          </div>
          <div className="h-2 rounded-full bg-border overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${pct}%`,
                background: pct === 100 ? '#1D9E75' : pct > 60 ? '#534AB7' : '#BA7517',
              }}
            />
          </div>
          <div className="flex flex-wrap gap-1.5 mt-3">
            {Object.entries(
              monthTasks.reduce((acc, t) => {
                const s = t.estado[0] || 'Sin estado'
                acc[s] = (acc[s] || 0) + 1
                return acc
              }, {})
            ).map(([estado, count]) => {
              const cfg = getStatusConfig([estado])
              return (
                <span
                  key={estado}
                  className="badge"
                  style={{ background: cfg.bgLight, color: cfg.textDark }}
                >
                  {count} {cfg.label}
                </span>
              )
            })}
          </div>
        </div>

        {/* Tareas por Tanda */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
          {sortedTandas.length === 0 && (
            <div className="text-center text-sm text-text-secondary py-8">
              Sin tareas este mes
            </div>
          )}
          {sortedTandas.map(tanda => (
            <div key={tanda}>
              <div className="flex items-center gap-2 mb-2 px-1">
                <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wide">
                  {tanda}
                </h3>
                <div className="flex-1 h-px bg-border" />
                <span className="text-xs text-text-secondary">{byTanda[tanda].length}</span>
              </div>
              <div className="space-y-0.5">
                {byTanda[tanda].map(task => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    designerMap={designerMap}
                    onSelectTask={(t) => {
                      onClose()
                      onSelectTask(t)
                    }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
