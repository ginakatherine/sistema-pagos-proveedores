// HU-017: Gráficos Dashboard
'use client';

import { EstadisticaPorEstado } from '../../../types';

interface GraficoEstadosProps {
  datos: EstadisticaPorEstado[];
}

export default function GraficoEstados({ datos }: GraficoEstadosProps) {
  const total = datos.reduce((sum, d) => sum + d.cantidad, 0);

  const colores = {
    pendiente: '#FCD34D',
    aprobado: '#34D399',
    rechazado: '#F87171',
    pagado: '#60A5FA'
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Distribución por Estado
      </h3>

      <div className="space-y-3">
        {datos.map(item => {
          const porcentaje = total > 0 ? (item.cantidad / total) * 100 : 0;
          const color = colores[item.estado as keyof typeof colores] || '#9CA3AF';

          return (
            <div key={item.estado}>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium capitalize">{item.estado}</span>
                <span className="text-gray-600">
                  {item.cantidad} ({porcentaje.toFixed(1)}%)
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="h-3 rounded-full transition-all duration-300"
                  style={{
                    width: `${porcentaje}%`,
                    backgroundColor: color
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {total === 0 && (
        <p className="text-center text-gray-500 py-4 text-sm">
          No hay datos disponibles
        </p>
      )}
    </div>
  );
}
