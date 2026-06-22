import { format } from 'date-fns'
import { es } from 'date-fns/locale'

export default function Header({ updating, connected, lastUpdated, onRefresh }) {
  const today = new Date()
  const dayStr = format(today, "EEEE d 'de' MMMM", { locale: es })
    .replace(/^\w/, c => c.toUpperCase())

  const greetingHour = today.getHours()
  const greeting = greetingHour < 12 ? 'Buenos días' : greetingHour < 19 ? 'Buenas tardes' : 'Buenas noches'

  return (
    <header className="bg-card border-b border-border px-6 py-4 flex items-center justify-between sticky top-0 z-40">
      {/* Saludo */}
      <div>
        <h1 className="text-lg font-semibold text-text-primary leading-tight">
          {greeting}, Amado
        </h1>
        <p className="text-sm text-text-secondary mt-0.5">{dayStr}</p>
      </div>

      {/* Logo / nombre */}
      <div className="hidden md:flex items-center gap-2">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold"
          style={{ background: '#534AB7' }}
        >
          A
        </div>
        <span className="text-sm font-semibold" style={{ color: '#534AB7' }}>
          A Ideas — Dashboard
        </span>
      </div>

      {/* Controles */}
      <div className="flex items-center gap-3">
        {/* Última actualización */}
        {lastUpdated && (
          <span className="hidden sm:block text-xs text-text-secondary">
            Actualizado {format(lastUpdated, 'HH:mm')}
          </span>
        )}

        {/* Indicador de estado */}
        <div className="flex items-center gap-1.5">
          {updating ? (
            <>
              <div
                className="w-2 h-2 rounded-full animate-pulse-soft"
                style={{ background: '#BA7517' }}
              />
              <span className="text-xs text-text-secondary hidden sm:block">Actualizando…</span>
            </>
          ) : connected ? (
            <>
              <div className="w-2 h-2 rounded-full" style={{ background: '#1D9E75' }} />
              <span className="text-xs text-text-secondary hidden sm:block">Conectado</span>
            </>
          ) : (
            <>
              <div className="w-2 h-2 rounded-full" style={{ background: '#E24B4A' }} />
              <span className="text-xs text-text-secondary hidden sm:block">Sin conexión</span>
            </>
          )}
        </div>

        {/* Botón refrescar */}
        <button
          onClick={onRefresh}
          disabled={updating}
          title="Actualizar datos"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 disabled:opacity-50 hover:opacity-90"
          style={{
            background: '#534AB7',
            color: '#FFFFFF',
          }}
        >
          <svg
            className={`w-3.5 h-3.5 ${updating ? 'animate-spin-slow' : ''}`}
            fill="none" stroke="currentColor" strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span className="hidden sm:block">Actualizar</span>
        </button>
      </div>
    </header>
  )
}
