import { useState } from 'react'
import { TEAM_MEMBERS, getStatusConfig } from '../config'
import { formatDate, isTodayDate } from '../utils/helpers'

// ──────────────────────────────────────────────────────────────────────────────
//  Sección: Para validar
// ──────────────────────────────────────────────────────────────────────────────
function ParaValidar({ tasks, clientMap, designerMap, onSelectTask }) {
  const toValidate = tasks.filter(t => t.estado.includes('Validación cliente'))

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2">
          <span
            className="w-2 h-2 rounded-full flex-shrink-0"
            style={{ background: '#E24B4A' }}
          />
          Para validar
        </h3>
        <span
          className="text-xs font-semibold px-2 py-0.5 rounded-full"
          style={{ background: '#FEE8E8', color: '#E24B4A' }}
        >
          {toValidate.length}
        </span>
      </div>

      {toValidate.length === 0 ? (
        <div className="px-4 py-5 text-center text-sm text-text-secondary">
          Todo al día ✓
        </div>
      ) : (
        <div className="divide-y divide-border max-h-56 overflow-y-auto">
          {toValidate.map(task => {
            const clientName = task.clientes[0] ? (clientMap[task.clientes[0]]?.nombre || '…') : '—'
            const designerName = task.disenadores[0] ? (designerMap[task.disenadores[0]] || '…') : '—'

            return (
              <div
                key={task.id}
                onClick={() => onSelectTask(task)}
                className="flex items-start gap-2 px-4 py-2.5 cursor-pointer hover:bg-bg transition-colors border-l-2"
                style={{ borderLeftColor: '#E24B4A' }}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-text-primary truncate leading-snug">
                    {task.nombre || 'Sin nombre'}
                  </p>
                  <p className="text-xs text-text-secondary mt-0.5 truncate">
                    {clientName} · {designerName}
                  </p>
                </div>
                {task.fechaPublicacion && (
                  <span className="text-xs text-text-secondary flex-shrink-0">
                    {formatDate(task.fechaPublicacion)}
                  </span>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
//  Sección: Mis tareas hoy
// ──────────────────────────────────────────────────────────────────────────────
function MisTareasHoy({ tasks, clientMap, onUpdateTask }) {
  const todayTasks = tasks.filter(t => isTodayDate(t.fechaPublicacion))
  const [checked, setChecked] = useState({})

  const handleCheck = async (task) => {
    const newState = !checked[task.id]
    setChecked(prev => ({ ...prev, [task.id]: newState }))
    if (newState) {
      await onUpdateTask(task.id, { estado: ['Publicado'] })
    }
  }

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2">
          <span
            className="w-2 h-2 rounded-full flex-shrink-0"
            style={{ background: '#534AB7' }}
          />
          Publicar hoy
        </h3>
        <span
          className="text-xs font-semibold px-2 py-0.5 rounded-full"
          style={{ background: '#EAE8F9', color: '#534AB7' }}
        >
          {todayTasks.length}
        </span>
      </div>

      {todayTasks.length === 0 ? (
        <div className="px-4 py-5 text-center text-sm text-text-secondary">
          Nada para publicar hoy
        </div>
      ) : (
        <div className="divide-y divide-border max-h-56 overflow-y-auto">
          {todayTasks.map(task => {
            const clientName = task.clientes[0] ? (clientMap[task.clientes[0]]?.nombre || '…') : '—'
            const isDone = checked[task.id] || task.estado.includes('Publicado')
            const cfg = getStatusConfig(task.estado)

            return (
              <div
                key={task.id}
                className="flex items-center gap-3 px-4 py-2.5 hover:bg-bg transition-colors"
              >
                <input
                  type="checkbox"
                  checked={isDone}
                  onChange={() => handleCheck(task)}
                  className="w-4 h-4 rounded cursor-pointer flex-shrink-0"
                  style={{ accentColor: '#534AB7' }}
                />
                <div className="min-w-0 flex-1">
                  <p className={`text-xs font-medium leading-snug truncate ${isDone ? 'line-through text-text-muted' : 'text-text-primary'}`}>
                    {task.nombre || 'Sin nombre'}
                  </p>
                  <p className="text-xs text-text-secondary truncate">{clientName}</p>
                </div>
                <span
                  className="badge text-xs flex-shrink-0"
                  style={{ background: cfg.bgLight, color: cfg.textDark }}
                >
                  {cfg.label}
                </span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
//  Sección: Equipo ahora
// ──────────────────────────────────────────────────────────────────────────────
function EquipoAhora({ tasks, designerMap }) {
  // Construir lista de miembros del equipo combinando TEAM_MEMBERS config + IDs reales resueltos
  // Si los IDs reales ya están en designerMap los usamos, si no usamos los nombres configurados

  // Obtener todos los IDs de diseñadores en las tareas
  const allDesignerIds = [...new Set(tasks.flatMap(t => t.disenadores))]

  // Combinar: si hay IDs resueltos en designerMap, crear entradas dinámicas
  const members = allDesignerIds.length > 0 && Object.keys(designerMap).length > 0
    ? allDesignerIds.map((id, idx) => ({
        id,
        name: designerMap[id] || `Diseñador ${idx + 1}`,
        avatar: (designerMap[id] || 'D')[0].toUpperCase(),
        color: ['#534AB7', '#1D9E75', '#E24B4A', '#BA7517', '#2563EB'][idx % 5],
      }))
    : TEAM_MEMBERS // fallback a config

  const memberStats = members.map(member => {
    const memberTasks = tasks.filter(t =>
      t.disenadores.includes(member.id) &&
      !t.estado.includes('Finalizado') &&
      !t.estado.includes('Publicado')
    )

    const byStatus = {}
    memberTasks.forEach(t => {
      const s = t.estado[0] || 'Sin estado'
      byStatus[s] = (byStatus[s] || 0) + 1
    })

    const topStatus = Object.entries(byStatus).sort((a, b) => b[1] - a[1])[0]

    return {
      ...member,
      total: memberTasks.length,
      topStatus: topStatus ? topStatus[0] : null,
      topCount: topStatus ? topStatus[1] : 0,
    }
  })

  return (
    <div className="card overflow-hidden">
      <div className="px-4 py-3 border-b border-border">
        <h3 className="text-sm font-semibold text-text-primary">Equipo ahora</h3>
      </div>

      <div className="p-3 grid grid-cols-2 gap-2">
        {memberStats.map(m => {
          const cfg = m.topStatus ? getStatusConfig([m.topStatus]) : null
          return (
            <div
              key={m.id}
              className="p-3 rounded-xl border border-border flex flex-col gap-2 hover:border-primary-light transition-colors"
            >
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                  style={{ background: m.color }}
                >
                  {m.avatar}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-text-primary truncate">{m.name}</p>
                  <p className="text-xs text-text-secondary">{m.total} activa{m.total !== 1 ? 's' : ''}</p>
                </div>
              </div>
              {cfg && m.total > 0 && (
                <div
                  className="text-xs px-2 py-1 rounded-md text-center font-medium truncate"
                  style={{ background: cfg.bgLight, color: cfg.textDark }}
                >
                  {m.topCount} en {cfg.label}
                </div>
              )}
              {m.total === 0 && (
                <div className="text-xs text-center text-text-muted py-1">Sin tareas</div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
//  Sidebar completo
// ──────────────────────────────────────────────────────────────────────────────
export default function Sidebar({ tasks, clientMap, designerMap, onSelectTask, onUpdateTask }) {
  return (
    <div className="flex flex-col gap-4">
      <ParaValidar
        tasks={tasks}
        clientMap={clientMap}
        designerMap={designerMap}
        onSelectTask={onSelectTask}
      />
      <MisTareasHoy
        tasks={tasks}
        clientMap={clientMap}
        onUpdateTask={onUpdateTask}
      />
      <EquipoAhora
        tasks={tasks}
        designerMap={designerMap}
      />
    </div>
  )
}
