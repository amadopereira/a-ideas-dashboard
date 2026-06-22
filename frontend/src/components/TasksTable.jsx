import { useState, useMemo } from 'react'
import { getStatusConfig, ALL_ESTADOS } from '../config'
import { formatDate, groupBy, sortBy } from '../utils/helpers'

// ──────────────────────────────────────────────────────────────────────────────
//  Badge de estado
// ──────────────────────────────────────────────────────────────────────────────
function StatusBadge({ estado }) {
  const cfg = getStatusConfig(estado)
  return (
    <span className="badge" style={{ background: cfg.bgLight, color: cfg.textDark }}>
      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: cfg.bg }} />
      {cfg.label}
    </span>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
//  Fila de tarea
// ──────────────────────────────────────────────────────────────────────────────
function TaskRow({ task, clientMap, designerMap, onSelectTask }) {
  const clientName = task.clientes[0] ? (clientMap[task.clientes[0]]?.nombre || '…') : '—'
  const designerName = task.disenadores.length > 0
    ? task.disenadores.map(id => designerMap[id] || '…').join(', ')
    : '—'

  return (
    <tr
      className="border-b border-border hover:bg-bg cursor-pointer transition-colors group"
      onClick={() => onSelectTask(task)}
    >
      {/* Nombre */}
      <td className="px-4 py-2.5 max-w-[220px]">
        <span className="text-xs font-medium text-text-primary truncate block group-hover:text-primary">
          {task.nombre || 'Sin nombre'}
        </span>
      </td>
      {/* Cliente */}
      <td className="px-4 py-2.5">
        <span className="text-xs text-text-secondary truncate block max-w-[120px]">{clientName}</span>
      </td>
      {/* Estado */}
      <td className="px-4 py-2.5">
        <StatusBadge estado={task.estado} />
      </td>
      {/* Diseñador */}
      <td className="px-4 py-2.5 hidden md:table-cell">
        <span className="text-xs text-text-secondary truncate block max-w-[100px]">{designerName}</span>
      </td>
      {/* Formato */}
      <td className="px-4 py-2.5 hidden lg:table-cell">
        <span className="text-xs text-text-secondary">{task.formato || '—'}</span>
      </td>
      {/* Tanda */}
      <td className="px-4 py-2.5 hidden lg:table-cell">
        <span className="text-xs text-text-secondary">{task.tanda || '—'}</span>
      </td>
      {/* Fecha */}
      <td className="px-4 py-2.5 hidden sm:table-cell">
        <span className="text-xs text-text-secondary whitespace-nowrap">
          {formatDate(task.fechaPublicacion)}
        </span>
      </td>
      {/* Links */}
      <td className="px-4 py-2.5">
        <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
          {task.linkDrive && (
            <a
              href={task.linkDrive}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs px-2 py-1 rounded-md transition-colors hover:opacity-80"
              style={{ background: '#EAE8F9', color: '#534AB7' }}
              title="Abrir Drive"
            >
              Drive
            </a>
          )}
          {task.linkPPT && (
            <a
              href={task.linkPPT}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs px-2 py-1 rounded-md transition-colors hover:opacity-80"
              style={{ background: '#E6F7F1', color: '#1D9E75' }}
              title="Abrir Slide"
            >
              Slide
            </a>
          )}
        </div>
      </td>
    </tr>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
//  Filtros
// ──────────────────────────────────────────────────────────────────────────────
function FilterSelect({ label, value, onChange, options }) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      className="text-xs border border-border rounded-lg px-3 py-1.5 bg-card text-text-primary appearance-none cursor-pointer hover:border-primary transition-colors"
    >
      <option value="">{label}</option>
      {options.map(o => (
        <option key={o.value || o} value={o.value || o}>
          {o.label || o}
        </option>
      ))}
    </select>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
//  Tabla principal
// ──────────────────────────────────────────────────────────────────────────────
export default function TasksTable({ tasks, clients, clientMap, designerMap, onSelectTask, initialFilter }) {
  const [filterEstado, setFilterEstado] = useState(initialFilter?.estado || '')
  const [filterCliente, setFilterCliente] = useState(initialFilter?.cliente || '')
  const [filterMes, setFilterMes] = useState(initialFilter?.mes || '')
  const [groupByField, setGroupByField] = useState('')
  const [searchText, setSearchText] = useState('')

  // Opciones de filtro
  const clientOptions = clients.map(c => ({ value: c.id, label: c.nombre }))
  const mesOptions = [...new Set(tasks.map(t => t.mes).filter(Boolean))].sort()
  const groupByOptions = [
    { value: '', label: 'Sin agrupación' },
    { value: 'estado', label: 'Por estado' },
    { value: 'cliente', label: 'Por cliente' },
    { value: 'tanda', label: 'Por tanda' },
  ]

  // Filtrado
  const filtered = useMemo(() => {
    return tasks.filter(t => {
      if (filterEstado && !t.estado.includes(filterEstado)) return false
      if (filterCliente && !t.clientes.includes(filterCliente)) return false
      if (filterMes && t.mes !== filterMes) return false
      if (searchText) {
        const s = searchText.toLowerCase()
        const nombre = (t.nombre || '').toLowerCase()
        const cliente = t.clientes[0] ? (clientMap[t.clientes[0]]?.nombre || '').toLowerCase() : ''
        if (!nombre.includes(s) && !cliente.includes(s)) return false
      }
      return true
    })
  }, [tasks, filterEstado, filterCliente, filterMes, searchText, clientMap])

  // Agrupación
  const grouped = useMemo(() => {
    if (!groupByField) return { '': filtered }
    if (groupByField === 'estado') return groupBy(filtered, t => t.estado[0] || 'Sin estado')
    if (groupByField === 'cliente') return groupBy(filtered, t =>
      t.clientes[0] ? (clientMap[t.clientes[0]]?.nombre || 'Sin cliente') : 'Sin cliente'
    )
    if (groupByField === 'tanda') return groupBy(filtered, t => t.tanda || 'Sin tanda')
    return { '': filtered }
  }, [filtered, groupByField, clientMap])

  const clearFilters = () => {
    setFilterEstado('')
    setFilterCliente('')
    setFilterMes('')
    setSearchText('')
  }

  const hasFilters = filterEstado || filterCliente || filterMes || searchText

  return (
    <div className="card overflow-hidden">
      {/* Header + Filtros */}
      <div className="px-5 py-4 border-b border-border">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-text-primary">
            Todas las tareas
            <span className="ml-2 text-xs font-normal text-text-secondary">
              ({filtered.length} de {tasks.length})
            </span>
          </h2>
          <FilterSelect
            label="Agrupar por"
            value={groupByField}
            onChange={setGroupByField}
            options={groupByOptions}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {/* Búsqueda */}
          <div className="relative flex-1 min-w-[180px]">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-secondary"
              fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Buscar tarea o cliente…"
              value={searchText}
              onChange={e => setSearchText(e.target.value)}
              className="w-full text-xs border border-border rounded-lg pl-8 pr-3 py-1.5 bg-card text-text-primary placeholder-text-muted focus:border-primary transition-colors"
            />
          </div>

          <FilterSelect
            label="Estado"
            value={filterEstado}
            onChange={setFilterEstado}
            options={ALL_ESTADOS}
          />
          <FilterSelect
            label="Cliente"
            value={filterCliente}
            onChange={setFilterCliente}
            options={clientOptions}
          />
          <FilterSelect
            label="Mes"
            value={filterMes}
            onChange={setFilterMes}
            options={mesOptions}
          />

          {hasFilters && (
            <button
              onClick={clearFilters}
              className="text-xs px-3 py-1.5 rounded-lg border border-border text-text-secondary hover:bg-bg transition-colors"
            >
              Limpiar
            </button>
          )}
        </div>
      </div>

      {/* Tabla */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px]">
          <thead>
            <tr className="border-b border-border bg-bg">
              <th className="px-4 py-2 text-left text-xs font-medium text-text-secondary">Tarea</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-text-secondary">Cliente</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-text-secondary">Estado</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-text-secondary hidden md:table-cell">Diseñador</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-text-secondary hidden lg:table-cell">Formato</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-text-secondary hidden lg:table-cell">Tanda</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-text-secondary hidden sm:table-cell">Fecha pub.</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-text-secondary">Links</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(grouped).map(([group, groupTasks]) => (
              <>
                {groupByField && group !== '' && (
                  <tr key={`group-${group}`} className="bg-bg">
                    <td colSpan="8" className="px-4 py-2">
                      <span className="text-xs font-semibold text-text-secondary uppercase tracking-wide">
                        {group} ({groupTasks.length})
                      </span>
                    </td>
                  </tr>
                )}
                {groupTasks.map(task => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    clientMap={clientMap}
                    designerMap={designerMap}
                    onSelectTask={onSelectTask}
                  />
                ))}
              </>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan="8" className="px-4 py-8 text-center text-sm text-text-secondary">
                  No hay tareas que coincidan con los filtros
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
