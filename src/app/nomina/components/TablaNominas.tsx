interface Nomina {
  _id: string;
  empleado: {
    _id: string;
    nombres: string;
    apellidos: string;
    cedula: string;
    cargo: string;
    departamento: string;
  };
  periodo: { mes: number; anio: number };
  sueldoBase: number;
  calculos: {
    totalIngresos: number;
    totalDescuentos: number;
    sueldoNeto: number;
  };
  observaciones?: string;
  createdAt: string;
}

interface TablaNominasProps {
  nominas: Nomina[];
  loading: boolean;
  onVerDetalles: (nomina: Nomina) => void;
}

const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

export default function TablaNominas({
  nominas,
  loading,
  onVerDetalles
}: TablaNominasProps) {

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-center items-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (nominas.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="text-center py-8 text-gray-500">
          No se encontraron nóminas con los filtros aplicados
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Empleado
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Período
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Sueldo Base
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Sueldo Neto
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {nominas.map((nomina) => (
              <tr key={nomina._id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {nomina.empleado.nombres} {nomina.empleado.apellidos}
                    </div>
                    <div className="text-sm text-gray-500">{nomina.empleado.cargo}</div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {MESES[nomina.periodo.mes - 1]} {nomina.periodo.anio}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  ${nomina.sueldoBase.toLocaleString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  ${nomina.calculos.sueldoNeto.toLocaleString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex justify-center space-x-2">
                    {/* Botón Ver Detalles */}
                    <button
                      onClick={() => onVerDetalles(nomina)}
                      className="inline-flex items-center justify-center w-8 h-8 bg-green-50 hover:bg-green-100 rounded transition-colors"
                      title="Ver detalles"
                    >
                      <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                        <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}