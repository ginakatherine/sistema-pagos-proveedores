// Modal para mostrar detalles completos de una nómina
'use client';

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
  horasExtras: {
    cantidad: number;
    valorHora: number;
  };
  bonificaciones: number;
  descuentos: {
    iess: number;
    impuestoRenta: number;
    prestamos: number;
    otros: number;
  };
  calculos: {
    totalIngresos: number;
    totalDescuentos: number;
    sueldoNeto: number;
  };
  observaciones?: string;
  createdAt: string;
  updatedAt: string;
}

interface ModalDetallesNominaProps {
  nomina: Nomina | null;
  onClose: () => void;
}

const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

export default function ModalDetallesNomina({ nomina, onClose }: ModalDetallesNominaProps) {
  if (!nomina) return null;

  const formatFecha = (fecha: string) => {
    return new Date(fecha).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-screen overflow-y-auto mx-4">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">
              Detalles de Nómina - {nomina.empleado.nombres} {nomina.empleado.apellidos}
            </h3>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 text-xl font-semibold"
            >
              ×
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Información del Empleado */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="text-lg font-semibold text-black mb-3">Información del Empleado</h4>
              <div className="space-y-2 text-sm text-black">
                <div><span className="font-medium">Nombre:</span> {nomina.empleado.nombres} {nomina.empleado.apellidos}</div>
                <div><span className="font-medium">Cédula:</span> {nomina.empleado.cedula}</div>
                <div><span className="font-medium">Cargo:</span> {nomina.empleado.cargo}</div>
                <div><span className="font-medium">Departamento:</span> {nomina.empleado.departamento}</div>
              </div>
            </div>

            {/* Información del Período */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="text-lg font-semibold text-black mb-3">Información del Período</h4>
              <div className="space-y-2 text-sm text-black">
                <div><span className="font-medium">Período:</span> {MESES[nomina.periodo.mes - 1]} {nomina.periodo.anio}</div>
                <div><span className="font-medium">Fecha de creación:</span> {formatFecha(nomina.createdAt)}</div>
              </div>
            </div>
          </div>

          {/* Detalles Financieros */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Ingresos */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <h4 className="text-lg font-semibold text-black mb-3">Ingresos</h4>
              <div className="space-y-2 text-sm text-black">
                <div className="flex justify-between">
                  <span>Sueldo Base:</span>
                  <span className="font-medium">${nomina.sueldoBase.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Horas Extras ({nomina.horasExtras.cantidad}h):</span>
                  <span className="font-medium">${(nomina.horasExtras.cantidad * nomina.horasExtras.valorHora).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Bonificaciones:</span>
                  <span className="font-medium">${nomina.bonificaciones.toLocaleString()}</span>
                </div>
                <div className="border-t pt-2 flex justify-between font-semibold text-black">
                  <span>Total Ingresos:</span>
                  <span>${nomina.calculos.totalIngresos.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Descuentos */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <h4 className="text-lg font-semibold text-black mb-3">Descuentos</h4>
              <div className="space-y-2 text-sm text-black">
                <div className="flex justify-between">
                  <span>IESS (9.45%):</span>
                  <span className="font-medium">${nomina.descuentos.iess.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Impuesto a la Renta:</span>
                  <span className="font-medium">${nomina.descuentos.impuestoRenta.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Préstamos:</span>
                  <span className="font-medium">${nomina.descuentos.prestamos.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Otros:</span>
                  <span className="font-medium">${nomina.descuentos.otros.toLocaleString()}</span>
                </div>
                <div className="border-t pt-2 flex justify-between font-semibold text-black">
                  <span>Total Descuentos:</span>
                  <span>${nomina.calculos.totalDescuentos.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Resumen */}
            <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-200">
              <h4 className="text-lg font-semibold text-black mb-3">Resumen</h4>
              <div className="space-y-2 text-sm text-black">
                <div className="flex justify-between">
                  <span>Total Ingresos:</span>
                  <span className="font-medium">${nomina.calculos.totalIngresos.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total Descuentos:</span>
                  <span className="font-medium">-${nomina.calculos.totalDescuentos.toLocaleString()}</span>
                </div>
                <div className="border-t pt-2 flex justify-between font-bold text-lg text-black">
                  <span>Sueldo Neto:</span>
                  <span>${nomina.calculos.sueldoNeto.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Observaciones */}
          {nomina.observaciones && (
            <div className="mt-6 bg-gray-50 p-4 rounded-lg">
              <h4 className="text-lg font-semibold text-black mb-2">Observaciones</h4>
              <p className="text-sm text-black">{nomina.observaciones}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 flex justify-end border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-indigo-900 hover:bg-indigo-800 text-white rounded-lg font-medium shadow-lg transition-all duration-200"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}