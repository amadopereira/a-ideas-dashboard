import { useState, useEffect } from 'react'
import { getStatusConfig, ALL_ESTADOS } from '../config'
import { formatDateFull } from '../utils/helpers'

// ──────────────────────────────────────────────────────────────────────────────
//  Modal de detalle y edición de una tarea
// ──────────────────────────────────────────────────────────────────────────────
export default function TaskDetailModal({ task, clientMap, designerMap, onClose, onUpdate }) {
  const [editEstado, setEditEstado] = useState(task.estado[0] || '')
  const [editPauta, setEditPauta] = useState(task.pauta)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setEditEstado(task.estado[0] || '')
    setEditPauta(task.pauta)
  }, [task.id])

  // Cerrar con Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  const handleSave = async () => {
    setSaving(true)
    const updates = {}
    if (editEstado !== task.estado[0]) updates.estado = [editEstado]
    if (editPauta !== task.pauta) updates.pauta = editPauta
    if (Object.keys(updates).length > 0) {
      await onUpdate(task.id, updates)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    }
    setSaving(false)
  }

  const clientName = task.clientes[0] ? (clientMap[task.clientes[0]]?.nombre || '…') : '—'
  const designerNames = task.disenadores.length > 0
    ? task.disenadores.map(id => designerMap[id] || id).join(', ')
    : '—'
  const cfg = getStatusConfig(task.estado)
  const hasChanges = editEstado !== (task.estado[0] || '') || editPauta !== task.pauta

  return (
    <div className="modal-overlay animate-fade-in" onClick={onClose}>
      <div
        className="bg-card rounded-2xl shadow-modal w-full max-w-xl max-h-[90vh] overflow-y-auto animate-fade-in"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between px-6 pt-5 pb-4 border-b border-border sticky top-0 bg-card z-10">
          <div className="flex-1 min-w-0 pr-4">
            <h2 className="text-base font-semibold text-text-primary leading-snug">
              {task.nombre || 'Sin nombre'}
            </h2>
            <p className="text-sm text-text-secondary mt-0.5">{clientName}</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-text-secondary hover:bg-bg transition-colors flex-shrink-0"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Contenido */}
        <div className="px-6 py-5 space-y-5">

          {/* Estado (editable) */}
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">Estado</label>
            <select
              value={editEstado}
              onChange={e => setEditEstado(e.target.value)}
              className="w-full text-sm border border-border rounded-xl px-3 py-2 bg-card text-text-primary focus:border-primary transition-colors appearance-none"
            >
              {ALL_ESTADOS.map(e => (
                <option key={e} value={e}>{e}</option>
              ))}
            </select>
            {editEstado && (
              <div className="mt-1.5">
                <span
                  className="badge"
                  style={{ background: getStatusConfig([editEstado]).bgLight, color: getStatusConfig([editEstado]).textDark }}
                >
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: getStatusConfig([editEstado]).bg }} />
                  {getStatusConfig([editEstado]).label}
                </span>
              </div>
            )}
          </div>

          {/* Grid de detalles */}
          <div className="grid grid-cols-2 gap-4">
            <Field label="Diseñador" value={designerNames} />
            <Field label="Fecha de publicación" value={formatDateFull(task.fechaPublicacion)} />
            <Field label="Mes" value={task.mes || '—'} />
            <Field label="Tanda" value={task.tanda || '—'} />
            <Field label="Formato" value={task.formato || '—'} />
            <Field label="Pilar" value={task.pilar || '—'} />
          </div>

          {/* Redes */}
          {task.redes && task.redes.length > 0 && (
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">Redes</label>
              <div className="flex flex-wrap gap-1.5">
                {task.redes.map(red => (
                  <span
                    key={red}
                    className="badge"
                    style={{ background: '#F5F4F0', color: '#534AB7', border: '1px solid #E8E7E3' }}
                  >
                    {red}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Pauta (editable) */}
          <div className="flex items-center gap-3 py-2 px-3 rounded-xl bg-bg">
            <input
              type="checkbox"
              id="pauta-check"
              checked={editPauta}
              onChange={e => setEditPauta(e.target.checked)}
              className="w-4 h-4 rounded cursor-pointer"
              style={{ accentColor: '#534AB7' }}
            />
            <label htmlFor="pauta-check" className="text-sm font-medium text-text-primary cursor-pointer">
              Tiene pauta
            </label>
          </div>

          {/* Links */}
          <div className="flex gap-2 flex-wrap">
            {task.linkDrive && (
              <a
                href={task.linkDrive}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-opacity hover:opacity-80"
                style={{ background: '#EAE8F9', color: '#534AB7' }}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
                Abrir Drive
              </a>
            )}
            {task.linkPPT && (
              <a
                href={task.linkPPT}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-opacity hover:opacity-80"
                style={{ background: '#E6F7F1', color: '#1D9E75' }}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
                Abrir Slide
              </a>
            )}
            {task.notionUrl && (
              <a
                href={task.notionUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-opacity hover:opacity-80"
                style={{ background: '#F5F4F0', color: '#888888', border: '1px solid #E8E7E3' }}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
                Ver en Notion
              </a>
            )}
          </div>
        </div>

        {/* Footer con guardar */}
        <div className="px-6 py-4 border-t border-border flex items-center justify-between sticky bottom-0 bg-card">
          <span className="text-xs text-text-secondary">
            {saved ? (
              <span className="text-success">✓ Guardado en Notion</span>
            ) : hasChanges ? (
              'Cambios sin guardar'
            ) : (
              `ID: ${task.id.slice(0, 8)}…`
            )}
          </span>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-medium border border-border text-text-secondary hover:bg-bg transition-colors"
            >
              Cerrar
            </button>
            <button
              onClick={handleSave}
              disabled={!hasChanges || saving}
              className="px-4 py-2 rounded-xl text-sm font-medium text-white transition-all disabled:opacity-40 hover:opacity-90"
              style={{ background: '#534AB7' }}
            >
              {saving ? 'Guardando…' : 'Guardar en Notion'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function Field({ label, value }) {
  return (
    <div>
      <label className="block text-xs font-medium text-text-secondary mb-1">{label}</label>
      <p className="text-sm text-text-primary">{value || '—'}</p>
    </div>
  )
}
