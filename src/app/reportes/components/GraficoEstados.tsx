// HU-010: Componente gráfico de distribución de solicitudes por estado - Sprint 4
'use client';

interface EstadisticasSolicitud {
  _id: string;
  total: number;
  montoTotal: number;
}

interface GraficoEstadosProps {
  datos: EstadisticasSolicitud[];
  onDescargarPDF?: (estado: string) => void;
}

export default function GraficoEstados({ datos, onDescargarPDF }: GraficoEstadosProps) {
  
  // Calcular el total para porcentajes
  const totalSolicitudes = datos.reduce((sum, item) => sum + item.total, 0);
  
  // Colores y nombres mejorados por estado
  const getColorEstado = (estado: string) => {
    const estados = estado.toLowerCase();
    if (estados === 'pendiente') return 'from-yellow-400 to-amber-500';
    if (estados === 'revisado') return 'from-blue-400 to-cyan-500';
    if (estados === 'aprobado') return 'from-emerald-400 to-green-500';
    if (estados === 'rechazado') return 'from-red-400 to-rose-500';
    if (estados === 'requiere_correccion') return 'from-orange-400 to-red-400';
    if (estados === 'pagado') return 'from-purple-400 to-indigo-500';
    return 'from-gray-400 to-gray-500';
  };

  const getNombreEstado = (estado: string) => {
    const estados = estado.toLowerCase();
    if (estados === 'revisado') return 'Revisado';
    if (estados === 'aprobado') return 'Aprobado';
    if (estados === 'rechazado') return 'Rechazado';
    if (estados === 'requiere_correccion') return 'Requiere Corrección';
    if (estados === 'pendiente') return 'Pendiente';
    if (estados === 'pagado') return 'Pagado';
    return estado.charAt(0).toUpperCase() + estado.slice(1).replace(/_/g, ' ');
  };

  const formatearMonto = (monto: number) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN'
    }).format(monto);
  };

  return (
    <div className="bg-gradient-to-br from-white to-gray-50 p-6 rounded-xl shadow-lg border border-gray-100">
      <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        Solicitudes por Estado
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
        {datos.map((item) => {
          const porcentaje = totalSolicitudes > 0 
            ? ((item.total / totalSolicitudes) * 100).toFixed(1) 
            : 0;

          return (
            <div key={item._id} className="flex flex-col items-center group">
              {/* Círculo mejorado con gradiente y animación */}
              <button
                onClick={() => onDescargarPDF?.(item._id)}
                className={`relative w-28 h-28 rounded-full bg-gradient-to-br ${getColorEstado(item._id)} flex items-center justify-center mb-4 shadow-lg transform transition-all duration-300 group-hover:scale-110 group-hover:shadow-2xl cursor-pointer`}
              >
                <div className="absolute inset-0 rounded-full bg-white opacity-0 group-hover:opacity-20 transition-opacity"></div>
                <span className="text-white font-bold text-2xl drop-shadow-lg z-10">{porcentaje}%</span>
              </button>
              
              {/* Información mejorada */}
              <span className="text-base font-bold text-gray-800 text-center mb-1">
                {getNombreEstado(item._id)}
              </span>
              <span className="text-sm text-gray-600 font-medium">
                {item.total} {item.total === 1 ? 'solicitud' : 'solicitudes'}
              </span>
              <span className="text-sm font-semibold text-indigo-600 mt-2">
                {formatearMonto(item.montoTotal)}
              </span>
            </div>
          );
        })}
      </div>

      {datos.length === 0 && (
        <p className="text-center text-gray-500 py-8">
          No hay datos para mostrar
        </p>
      )}
    </div>
  );
}
