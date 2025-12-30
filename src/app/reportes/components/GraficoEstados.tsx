// HU-010: Componente gráfico de distribución de solicitudes por estado - Sprint 4
'use client';

interface EstadisticasSolicitud {
  _id: string;
  total: number;
  montoTotal: number;
}

interface GraficoEstadosProps {
  datos: EstadisticasSolicitud[];
}

export default function GraficoEstados({ datos }: GraficoEstadosProps) {
  
  // Calcular el total para porcentajes
  const totalSolicitudes = datos.reduce((sum, item) => sum + item.total, 0);
  
  // Colores por estado
  const getColorEstado = (estado: string) => {
    const colores: Record<string, string> = {
      'pendiente': 'bg-yellow-500',
      'Revisado': 'bg-blue-500',
      'aprobado': 'bg-green-500',
      'rechazado': 'bg-red-500',
      'Requiere corrección': 'bg-orange-500',
      'pagado': 'bg-purple-500'
    };
    return colores[estado] || 'bg-gray-500';
  };

  const formatearMonto = (monto: number) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN'
    }).format(monto);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        Solicitudes por Estado
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
        {datos.map((item) => {
          const porcentaje = totalSolicitudes > 0 
            ? ((item.total / totalSolicitudes) * 100).toFixed(1) 
            : 0;

          return (
            <div key={item._id} className="flex flex-col items-center">
              {/* Círculo con porcentaje */}
              <div className={`w-24 h-24 rounded-full ${getColorEstado(item._id)} flex items-center justify-center mb-3`}>
                <span className="text-white font-bold text-lg">{porcentaje}%</span>
              </div>
              
              {/* Estado y cantidad */}
              <span className="text-sm font-medium text-gray-700 capitalize text-center mb-1">
                {item._id}
              </span>
              <span className="text-xs text-gray-600">
                {item.total} solicitudes
              </span>
              <span className="text-xs text-gray-500 mt-1">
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
