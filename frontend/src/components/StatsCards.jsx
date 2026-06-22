// ──────────────────────────────────────────────────────────────────────────────
//  4 Tarjetas de estadísticas en el top del dashboard
// ──────────────────────────────────────────────────────────────────────────────

function StatCard({ title, value, icon, color, bgColor, subtitle, onClick }) {
  return (
    <div
      className={`card p-5 flex items-start gap-4 ${onClick ? 'cursor-pointer' : ''}`}
      onClick={onClick}
    >
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: bgColor }}
      >
        <span style={{ color }}>{icon}</span>
      </div>
      <div className="min-w-0">
        <p className="text-2xl font-bold leading-none" style={{ color }}>
          {value}
        </p>
        <p className="text-sm font-medium text-text-primary mt-1 leading-snug">{title}</p>
        {subtitle && (
          <p className="text-xs text-text-secondary mt-0.5">{subtitle}</p>
        )}
      </div>
    </div>
  )
}

export default function StatsCards({ stats, onFilterChange }) {
  const { activas, paraValidar, briefsPendientes, publicadosMes, mesActual } = stats

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        title="Tareas activas"
        value={activas}
        color="#534AB7"
        bgColor="#EAE8F9"
        subtitle="en producción"
        icon={
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
          </svg>
        }
        onClick={() => onFilterChange?.('all_active')}
      />
      <StatCard
        title="Para validar"
        value={paraValidar}
        color="#E24B4A"
        bgColor="#FEE8E8"
        subtitle="esperando aprobación"
        icon={
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        }
        onClick={() => onFilterChange?.('validacion_cliente')}
      />
      <StatCard
        title="Briefs pendientes"
        value={briefsPendientes}
        color="#BA7517"
        bgColor="#FEF3E2"
        subtitle="sin empezar"
        icon={
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        }
        onClick={() => onFilterChange?.('brief')}
      />
      <StatCard
        title="Publicados este mes"
        value={publicadosMes}
        color="#1D9E75"
        bgColor="#E6F7F1"
        subtitle={mesActual}
        icon={
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        }
        onClick={() => onFilterChange?.('publicado_mes')}
      />
    </div>
  )
}
