// HU-017: Resumen Financiero
'use client';

interface ResumenFinancieroProps {
  montoMes: number;
  montoAnio: number;
}

export default function ResumenFinanciero({ montoMes, montoAnio }: ResumenFinancieroProps) {
  return (
    <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-lg shadow-lg p-6 text-white">
      <h3 className="text-lg font-semibold mb-4">Resumen Financiero</h3>

      <div className="space-y-4">
        <div>
          <p className="text-sm opacity-90">Total Pagado Este Mes</p>
          <p className="text-3xl font-bold mt-1">
            ${montoMes.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
          </p>
        </div>

        <div className="border-t border-indigo-400 pt-4">
          <p className="text-sm opacity-90">Total Pagado Este Año</p>
          <p className="text-2xl font-bold mt-1">
            ${montoAnio.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
          </p>
        </div>

        <div className="bg-indigo-700 bg-opacity-50 rounded-lg p-3 mt-4">
          <div className="flex justify-between items-center">
            <span className="text-sm">Promedio Mensual</span>
            <span className="font-semibold">
              ${(montoAnio / new Date().getMonth() || 1).toLocaleString('es-ES', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
