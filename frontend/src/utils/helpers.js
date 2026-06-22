import { format, isToday, isSameDay, startOfMonth, endOfMonth,
         startOfWeek, endOfWeek, eachDayOfInterval, parseISO,
         addMonths, subMonths } from 'date-fns'
import { es } from 'date-fns/locale'

// ──────────────────────────────────────────────────────────────────────────────
//  Fechas
// ──────────────────────────────────────────────────────────────────────────────

export const formatDate = (dateStr) => {
  if (!dateStr) return '—'
  try {
    return format(parseISO(dateStr), 'd MMM', { locale: es })
  } catch {
    return dateStr
  }
}

export const formatDateFull = (dateStr) => {
  if (!dateStr) return '—'
  try {
    return format(parseISO(dateStr), "d 'de' MMMM yyyy", { locale: es })
  } catch {
    return dateStr
  }
}

export const formatDateShort = (dateStr) => {
  if (!dateStr) return '—'
  try {
    return format(parseISO(dateStr), 'dd/MM', { locale: es })
  } catch {
    return dateStr
  }
}

export const isTodayDate = (dateStr) => {
  if (!dateStr) return false
  try {
    return isToday(parseISO(dateStr))
  } catch {
    return false
  }
}

export const isSameDayDate = (dateStr, date) => {
  if (!dateStr) return false
  try {
    return isSameDay(parseISO(dateStr), date)
  } catch {
    return false
  }
}

// Genera la grilla del calendario (6 semanas, Lunes al inicio)
export const getCalendarGrid = (date) => {
  const monthStart = startOfMonth(date)
  const monthEnd = endOfMonth(date)
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 })
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 })
  return eachDayOfInterval({ start: calStart, end: calEnd })
}

export const prevMonth = (date) => subMonths(date, 1)
export const nextMonth = (date) => addMonths(date, 1)

export const formatMonthYear = (date) =>
  format(date, "MMMM yyyy", { locale: es })
    .replace(/^\w/, c => c.toUpperCase())

export const DAY_NAMES_SHORT = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

// ──────────────────────────────────────────────────────────────────────────────
//  Filtros y agrupación de tareas
// ──────────────────────────────────────────────────────────────────────────────

export const groupBy = (arr, keyFn) => {
  return arr.reduce((acc, item) => {
    const key = keyFn(item) || 'Sin grupo'
    if (!acc[key]) acc[key] = []
    acc[key].push(item)
    return acc
  }, {})
}

export const sortBy = (arr, keyFn, dir = 'asc') => {
  return [...arr].sort((a, b) => {
    const va = keyFn(a)
    const vb = keyFn(b)
    if (va == null) return 1
    if (vb == null) return -1
    if (va < vb) return dir === 'asc' ? -1 : 1
    if (va > vb) return dir === 'asc' ? 1 : -1
    return 0
  })
}

// ──────────────────────────────────────────────────────────────────────────────
//  Stats
// ──────────────────────────────────────────────────────────────────────────────

export const computeStats = (tasks, currentMonthName) => {
  const activas = tasks.filter(t =>
    !t.estado.includes('Finalizado') && !t.estado.includes('Publicado')
  ).length

  const paraValidar = tasks.filter(t =>
    t.estado.includes('Validación cliente')
  ).length

  const briefsPendientes = tasks.filter(t =>
    t.estado.includes('Brief')
  ).length

  const publicadosMes = tasks.filter(t =>
    t.estado.includes('Publicado') && t.mes === currentMonthName
  ).length

  return { activas, paraValidar, briefsPendientes, publicadosMes }
}

// ──────────────────────────────────────────────────────────────────────────────
//  Estado badge en cliente cards
// ──────────────────────────────────────────────────────────────────────────────

export const getClientBadge = (clientTasks) => {
  if (clientTasks.some(t => t.estado.includes('Validación cliente'))) {
    return { label: 'Para validar', color: '#E24B4A', bg: '#FEE8E8' }
  }
  if (clientTasks.some(t => t.estado.includes('Brief') || t.estado.includes('Validación brief'))) {
    return { label: 'Brief pendiente', color: '#BA7517', bg: '#FEF3E2' }
  }
  if (clientTasks.length === 0) {
    return { label: 'Sin tareas', color: '#888888', bg: '#F3F4F6' }
  }
  return { label: 'Al día', color: '#1D9E75', bg: '#E6F7F1' }
}

// ──────────────────────────────────────────────────────────────────────────────
//  Texto truncado
// ──────────────────────────────────────────────────────────────────────────────

export const truncate = (str, n = 30) =>
  str && str.length > n ? str.slice(0, n) + '…' : str || ''

// ──────────────────────────────────────────────────────────────────────────────
//  Iniciales para avatar
// ──────────────────────────────────────────────────────────────────────────────

export const getInitials = (name) => {
  if (!name) return '?'
  return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
}
