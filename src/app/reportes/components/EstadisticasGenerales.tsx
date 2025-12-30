// HU-010: Componente cards de estadísticas generales del sistema - Sprint 4
'use client';

interface EstadisticasGeneralesProps {
  totalSolicitudes: number;
  totalProveedores: number;
  totalEmpleados: number;
}

export default function EstadisticasGenerales({ 
  totalSolicitudes, 
  totalProveedores, 
  totalEmpleados 
}: EstadisticasGeneralesProps) {
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
      {/* Total de Solicitudes */}
      <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-indigo-500">
        <p className="text-sm text-gray-600 font-medium">Total Solicitudes</p>
        <p className="text-3xl font-bold text-gray-800 mt-2">{totalSolicitudes}</p>
      </div>

      {/* Total de Proveedores */}
      <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
        <p className="text-sm text-gray-600 font-medium">Proveedores Activos</p>
        <p className="text-3xl font-bold text-gray-800 mt-2">{totalProveedores}</p>
      </div>

      {/* Total de Empleados */}
      <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
        <p className="text-sm text-gray-600 font-medium">Total Empleados</p>
        <p className="text-3xl font-bold text-gray-800 mt-2">{totalEmpleados}</p>
      </div>
    </div>
  );
}
