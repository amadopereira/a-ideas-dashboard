import { isSameMonth } from 'date-fns'
import { getCalendarGrid, formatMonthYear, prevMonth, nextMonth,
         isTodayDate, isSameDayDate, DAY_NAMES_SHORT } from '../utils/helpers'
import { getStatusConfig } from '../config'

// ──────────────────────────────────────────────────────────────────────────────
//  Chip de tarea en el calendario
// ──────────────────────────────────────────────────────────────────────────────
function TaskChip({ task, clientMap, onSelect }) {
  const cfg = getStatusConfig(task.estado)
  const clientName = task.clientes.length > 0
    ? (clientMap[task.clientes[0]]?.nombre || '…')
    : ''
  const label = task.nombre || 'Sin nombre'

  return (
    <div
      className="tooltip-wrapper w-full"
      onClick={(e) => { e.stopPropagation(); onSelect(task) }}
    >
      <div
        className="text-xs px-1.5 py-0.5 rounded cursor-pointer truncate transition-opacity hover:opacity-80"
        style={{ background: cfg.bgLight, color: cfg.textDark, borderLeft: `2px solid ${cfg.bg}` }}
      >
        {label}
      </div>
      <div className="tooltip-content" style={{ maxWidth: '200px', whiteSpace: 'normal' }}>
        <strong>{label}</strong>
        {clientName && <><br />{clientName}</>}
        <br />
        <span style={{ color: cfg.bg }}>● {cfg.label}</span>
      </div>
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
//  Celda de día
// ──────────────────────────────────────────────────────────────────────────────
function DayCell({ date, tasks, currentMonth, clientMap, onSelectTask }) {
  const isCurrentMonth = isSameMonth(date, currentMonth)
  const isToday = isTodayDate(date.toISOString().split('T')[0])

  const MAX_VISIBLE = 3
  const visible = tasks.slice(0, MAX_VISIBLE)
  const overflow = tasks.length - MAX_VISIBLE

  return (
    <div
      className={`min-h-[80px] p-1 border-b border-r border-border transition-colors
        ${isCurrentMonth ? 'bg-card' : 'bg-bg'}
        ${isToday ? 'ring-1 ring-inset' : ''}
      `}
      style={isToday ? { ringColor: '#534AB7' } : {}}
    >
      {/* Número del día */}
      <div className="mb-1 flex items-center justify-end">
        <span
          className={`text-xs w-6 h-6 flex items-center justify-center rounded-full font-medium
            ${isToday ? 'text-white' : isCurrentMonth ? 'text-text-primary' : 'text-text-muted'}
          `}
          style={isToday ? { background: '#534AB7' } : {}}
        >
          {date.getDate()}
        </span>
      </div>

      {/* Chips de tareas */}
      <div className="flex flex-col gap-0.5">
        {visible.map(t => (
          <TaskChip key={t.id} task={t} clientMap={clientMap} onSelect={onSelectTask} />
        ))}
        {overflow > 0 && (
          <span className="text-xs text-text-secondary px-1">+{overflow} más</span>
        )}
      </div>
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
//  Calendario mensual
// ──────────────────────────────────────────────────────────────────────────────
export default function Calendar({ tasks, currentMonth, clientMap, onSelectTask, onMonthChange }) {
  const grid = getCalendarGrid(currentMonth)

  // Agrupar tareas por fecha
  const tasksByDate = {}
  tasks.forEach(task => {
    if (!task.fechaPublicacion) return
    const key = task.fechaPublicacion.split('T')[0]
    if (!tasksByDate[key]) tasksByDate[key] = []
    tasksByDate[key].push(task)
  })

  const getTasksForDay = (date) => {
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    return tasksByDate[key] || []
  }

  return (
    <div className="card overflow-hidden">
      {/* Header del calendario */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-border">
        <h2 className="text-sm font-semibold text-text-primary">Calendario de publicación</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onMonthChange(prevMonth(currentMonth))}
            className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-bg transition-colors"
          >
            <svg className="w-4 h-4 text-text-secondary" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <span className="text-sm font-medium text-text-primary min-w-[130px] text-center">
            {formatMonthYear(currentMonth)}
          </span>
          <button
            onClick={() => onMonthChange(nextMonth(currentMonth))}
            className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-bg transition-colors"
          >
            <svg className="w-4 h-4 text-text-secondary" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Grilla */}
      <div className="overflow-x-auto">
        <div className="min-w-[560px]">
          {/* Cabecera días de la semana */}
          <div className="grid grid-cols-7 border-b border-border">
            {DAY_NAMES_SHORT.map(d => (
              <div key={d} className="py-2 text-center text-xs font-medium text-text-secondary">
                {d}
              </div>
            ))}
          </div>

          {/* Celdas */}
          <div className="grid grid-cols-7">
            {grid.map((date, i) => (
              <DayCell
                key={i}
                date={date}
                tasks={getTasksForDay(date)}
                currentMonth={currentMonth}
                clientMap={clientMap}
                onSelectTask={onSelectTask}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Leyenda */}
      <div className="px-5 py-3 border-t border-border flex flex-wrap gap-3">
        {[
          { label: 'Brief', bg: '#F5EFE8', border: '#7C5C3E', text: '#7C5C3E' },
          { label: 'Diseño', bg: '#EFF6FF', border: '#2563EB', text: '#2563EB' },
          { label: 'Validación', bg: '#FEE8E8', border: '#E24B4A', text: '#E24B4A' },
          { label: 'Publicado', bg: '#E6F7F1', border: '#1D9E75', text: '#1D9E75' },
        ].map(item => (
          <div key={item.label} className="flex items-center gap-1">
            <div
              className="w-3 h-3 rounded-sm border-l-2"
              style={{ background: item.bg, borderColor: item.border }}
            />
            <span className="text-xs text-text-secondary">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
