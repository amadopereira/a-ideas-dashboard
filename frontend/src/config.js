// ──────────────────────────────────────────────────────────────────────────────
//  CONFIGURACIÓN DEL EQUIPO
//  Completar con los IDs de Notion de cada diseñador.
//  Para encontrar el ID: abrir la página del diseñador en Notion,
//  copiar la URL → el ID es el string al final (formato: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx)
// ──────────────────────────────────────────────────────────────────────────────

export const TEAM_MEMBERS = [
  { id: 'NOTION_ID_CESAR',  name: 'Cesar',  role: 'Director de Arte', avatar: 'C', color: '#534AB7' },
  { id: 'NOTION_ID_SOL',    name: 'Sol',    role: 'Diseñadora',       avatar: 'S', color: '#1D9E75' },
  { id: 'NOTION_ID_ANA',    name: 'Ana',    role: 'Video / Animación', avatar: 'A', color: '#E24B4A' },
  { id: 'NOTION_ID_GON',    name: 'Gon',    role: 'Video / Animación', avatar: 'G', color: '#BA7517' },
]

// ID del coordinador (Amado) — usado para "Mis tareas hoy"
export const COORDINATOR_ID = 'NOTION_ID_AMADO'

// ──────────────────────────────────────────────────────────────────────────────
//  COLORES Y ESTILOS DE ESTADO
// ──────────────────────────────────────────────────────────────────────────────

export const STATUS_CONFIG = {
  'Brief': {
    bg: '#7C5C3E',
    bgLight: '#F5EFE8',
    text: '#FFFFFF',
    textDark: '#7C5C3E',
    dot: '#7C5C3E',
    label: 'Brief',
  },
  'Validación brief': {
    bg: '#BA7517',
    bgLight: '#FEF3E2',
    text: '#FFFFFF',
    textDark: '#BA7517',
    dot: '#BA7517',
    label: 'Val. Brief',
  },
  'Diseño': {
    bg: '#2563EB',
    bgLight: '#EFF6FF',
    text: '#FFFFFF',
    textDark: '#2563EB',
    dot: '#2563EB',
    label: 'Diseño',
  },
  'Validación cliente': {
    bg: '#E24B4A',
    bgLight: '#FEE8E8',
    text: '#FFFFFF',
    textDark: '#E24B4A',
    dot: '#E24B4A',
    label: 'Val. Cliente',
  },
  'Validado cliente': {
    bg: '#EA580C',
    bgLight: '#FFF3EE',
    text: '#FFFFFF',
    textDark: '#EA580C',
    dot: '#EA580C',
    label: 'Validado',
  },
  'Publicado': {
    bg: '#1D9E75',
    bgLight: '#E6F7F1',
    text: '#FFFFFF',
    textDark: '#1D9E75',
    dot: '#1D9E75',
    label: 'Publicado',
  },
  'Finalizado': {
    bg: '#888888',
    bgLight: '#F3F4F6',
    text: '#FFFFFF',
    textDark: '#888888',
    dot: '#888888',
    label: 'Finalizado',
  },
  'Stand by': {
    bg: '#6B7280',
    bgLight: '#F9FAFB',
    text: '#FFFFFF',
    textDark: '#6B7280',
    dot: '#6B7280',
    label: 'Stand by',
  },
}

export const DEFAULT_STATUS_CONFIG = {
  bg: '#AAAAAA',
  bgLight: '#F5F5F5',
  text: '#FFFFFF',
  textDark: '#AAAAAA',
  dot: '#AAAAAA',
  label: 'Sin estado',
}

export const getStatusConfig = (estado) => {
  if (!estado || estado.length === 0) return DEFAULT_STATUS_CONFIG
  // Usar el primer estado de la lista
  return STATUS_CONFIG[estado[0]] || {
    ...DEFAULT_STATUS_CONFIG,
    label: estado[0],
  }
}

// ──────────────────────────────────────────────────────────────────────────────
//  HELPERS DE MES (en español, para matchear con Notion)
// ──────────────────────────────────────────────────────────────────────────────

export const MONTHS_ES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]

export const getCurrentMonthName = (date = new Date()) =>
  `${MONTHS_ES[date.getMonth()]} ${date.getFullYear()}`

export const getMonthName = (date) =>
  `${MONTHS_ES[date.getMonth()]} ${date.getFullYear()}`

// ──────────────────────────────────────────────────────────────────────────────
//  ESTADOS ACTIVOS (no finalizados)
// ──────────────────────────────────────────────────────────────────────────────

export const INACTIVE_ESTADOS = ['Finalizado', 'Publicado']
export const isActiveTask = (task) =>
  !task.estado.some(e => INACTIVE_ESTADOS.includes(e))

// Todos los estados posibles para dropdowns
export const ALL_ESTADOS = Object.keys(STATUS_CONFIG)
