import { getCurrentMonthName, getStatusConfig } from '../config'
import { getClientBadge } from '../utils/helpers'

// ──────────────────────────────────────────────────────────────────────────────
//  Barra de progreso
// ──────────────────────────────────────────────────────────────────────────────
function ProgressBar({ published, total }) {
  const pct = total > 0 ? Math.round((published / total) * 100) : 0
  return (
    <div>
      <div className="flex justify-between text-xs text-text-secondary mb-1">
        <span>{published} publicados</span>
        <span>{total} total</span>
      </div>
      <div className="h-1.5 rounded-full bg-border overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${pct}%`,
            background: pct === 100 ? '#1D9E75' : pct > 60 ? '#534AB7' : '#BA7517',
          }}
        />
      </div>
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
//  Card de un cliente
// ──────────────────────────────────────────────────────────────────────────────
function ClientCard({ client, tasks, designerMap, onSelectClient }) {
  const mesActual = getCurrentMonthName()
  const monthTasks = tasks.filter(t =>
    t.clientes.includes(client.id) && t.mes === mesActual
  )
  const published = monthTasks.filter(t => t.estado.includes('Publicado')).length
  const badge = getClientBadge(monthTasks.filter(t => !t.estado.includes('Finalizado')))

  // Diseñadores únicos asignados a este cliente este mes
  const designerIds = [...new Set(monthTasks.flatMap(t => t.disenadores))]
  const designerNames = designerIds
    .map(id => designerMap[id])
    .filter(Boolean)
    .slice(0, 2)

  const initials = (client.nombre || '?')
    .split(' ')
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase()

  return (
    <div
      className="card p-4 cursor-pointer hover:shadow-card-hover transition-all duration-150"
      onClick={() => onSelectClient(client)}
    >
      {/* Header */}
      <div className="flex items-start gap-3 mb-3">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
          style={{ background: '#534AB7' }}
        >
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="text-sm font-semibold text-text-primary truncate leading-snug">
            {client.nombre}
          </h4>
          {designerNames.length > 0 && (
            <p className="text-xs text-text-secondary truncate">
              {designerNames.join(', ')}
            </p>
          )}
        </div>
        {/* Badge */}
        <span
          className="badge flex-shrink-0"
          style={{ background: badge.bg, color: badge.color }}
        >
          {badge.label}
        </span>
      </div>

      {/* Progreso del mes */}
      <ProgressBar published={published} total={monthTasks.length} />

      {/* Estado rápido */}
      <div className="mt-3 flex flex-wrap gap-1">
        {['Brief', 'Diseño', 'Validación cliente', 'Publicado'].map(estado => {
          const count = monthTasks.filter(t => t.estado.includes(estado)).length
          if (count === 0) return null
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
        {monthTasks.length === 0 && (
          <span className="text-xs text-text-muted">Sin tareas este mes</span>
        )}
      </div>
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
//  Grid de clientes
// ──────────────────────────────────────────────────────────────────────────────
export default function ClientCards({ clients, tasks, designerMap, onSelectClient }) {
  if (clients.length === 0) return null

  return (
    <div>
      <h2 className="text-sm font-semibold text-text-primary mb-3">Clientes</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {clients.map(client => (
          <ClientCard
            key={client.id}
            client={client}
            tasks={tasks}
            designerMap={designerMap}
            onSelectClient={onSelectClient}
          />
        ))}
      </div>
    </div>
  )
}
