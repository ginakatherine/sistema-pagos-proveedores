// HU-017: Tendencia Semanal
'use client';

import { TendenciaMetrica } from '../../../types';

interface TendenciaSemanalProps {
  datos: TendenciaMetrica[];
}

export default function TendenciaSemanal({ datos }: TendenciaSemanalProps) {
  const maxSolicitudes = Math.max(...datos.map(d => d.solicitudes), 1);

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Tendencia Semanal
      </h3>

      <div className="flex items-end justify-between gap-2 h-48">
        {datos.map((dia, idx) => {
          const altura = (dia.solicitudes / maxSolicitudes) * 100;
          const fecha = new Date(dia.fecha);
          const diaSemana = fecha.toLocaleDateString('es-ES', { weekday: 'short' });

          return (
            <div key={idx} className="flex-1 flex flex-col items-center">
              <div className="w-full flex flex-col items-center justify-end h-full">
                <div className="text-xs font-medium text-gray-700 mb-1">
                  {dia.solicitudes}
                </div>
                <div
                  className="w-full bg-indigo-500 rounded-t transition-all duration-300 hover:bg-indigo-600"
                  style={{ height: `${altura}%` }}
                  title={`${dia.solicitudes} solicitudes - $${dia.monto.toLocaleString()}`}
                />
              </div>
              <div className="text-xs text-gray-600 mt-2 capitalize">
                {diaSemana}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Total Semana:</span>
          <span className="font-semibold text-gray-900">
            {datos.reduce((sum, d) => sum + d.solicitudes, 0)} solicitudes
          </span>
        </div>
        <div className="flex justify-between text-sm mt-1">
          <span className="text-gray-600">Monto Total:</span>
          <span className="font-semibold text-gray-900">
            ${datos.reduce((sum, d) => sum + d.monto, 0).toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
}
