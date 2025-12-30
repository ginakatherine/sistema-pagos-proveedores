// HU-015: Parámetros Operativos
'use client';

import { useState } from 'react';

interface ParametrosOperativosProps {
  configuracion: Record<string, unknown>;
}

export default function ParametrosOperativos({ configuracion }: ParametrosOperativosProps) {
  const [parametros, setParametros] = useState({
    limiteUsuario: (configuracion?.limiteUsuario as number) || 1000,
    limiteSupervisor: (configuracion?.limiteSupervisor as number) || 10000,
    limiteAdministrador: (configuracion?.limiteAdministrador as number) || 100000,
    montoMinimoAnticipo: (configuracion?.montoMinimoAnticipo as number) || 100,
    montoMaximoAnticipo: (configuracion?.montoMaximoAnticipo as number) || 50000,
    porcentajeMaximoAnticipo: (configuracion?.porcentajeMaximoAnticipo as number) || 50,
    estadosPersonalizados: (configuracion?.estadosPersonalizados as string[]) || ['Pendiente', 'Aprobado', 'Rechazado', 'Pagado']
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/configuracion', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(parametros)
      });
      
      const result = await response.json();
      
      if (response.ok) {
        alert('Parámetros operativos guardados exitosamente');
      } else {
        alert(`Error: ${result.message || 'No se pudo guardar la configuración'}`);
      }
    } catch {
      alert('Error al guardar la configuración');
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-medium text-gray-900">Parámetros Operativos</h3>
        <p className="text-sm text-gray-500">Límites, estados y flujos de trabajo</p>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Límites de Aprobación */}
        <div className="border border-gray-200 rounded-lg p-6">
          <h4 className="text-md font-medium text-gray-900 mb-4">Límites de Aprobación ($)</h4>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-black mb-1">Usuario Regular</label>
              <input
                type="number"
                value={parametros.limiteUsuario}
                onChange={(e) => setParametros({...parametros, limiteUsuario: Number(e.target.value)})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-black mb-1">Supervisor</label>
              <input
                type="number"
                value={parametros.limiteSupervisor}
                onChange={(e) => setParametros({...parametros, limiteSupervisor: Number(e.target.value)})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-black mb-1">Administrador</label>
              <input
                type="number"
                value={parametros.limiteAdministrador}
                onChange={(e) => setParametros({...parametros, limiteAdministrador: Number(e.target.value)})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Configuración de Anticipos */}
        <div className="border border-gray-200 rounded-lg p-6">
          <h4 className="text-md font-medium text-gray-900 mb-4">Configuración de Anticipos</h4>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-black mb-1">Monto Mínimo ($)</label>
              <input
                type="number"
                value={parametros.montoMinimoAnticipo}
                onChange={(e) => setParametros({...parametros, montoMinimoAnticipo: Number(e.target.value)})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-black mb-1">Monto Máximo ($)</label>
              <input
                type="number"
                value={parametros.montoMaximoAnticipo}
                onChange={(e) => setParametros({...parametros, montoMaximoAnticipo: Number(e.target.value)})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-black mb-1">Porcentaje Máximo Anticipo (%)</label>
              <input
                type="number"
                value={parametros.porcentajeMaximoAnticipo}
                onChange={(e) => setParametros({...parametros, porcentajeMaximoAnticipo: Number(e.target.value)})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-indigo-500"
                min="1"
                max="100"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Estados Personalizados */}
      <div className="border border-gray-200 rounded-lg p-6">
        <h4 className="text-md font-medium text-gray-900 mb-4">Estados de Flujo de Pagos</h4>
        <div className="flex flex-wrap gap-2">
          {parametros.estadosPersonalizados.map((estado: string, index: number) => (
            <span
              key={index}
              className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-indigo-100 text-indigo-800"
            >
              {estado}
            </span>
          ))}
        </div>
        <p className="text-sm text-gray-500 mt-2">
          Estados configurables según la política administrativa de la empresa
        </p>
      </div>

        <div className="pt-6 border-t border-gray-200 flex justify-end">
          <button
            type="submit"
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
          >
            Guardar Parámetros
          </button>
        </div>
      </form>
    </div>
  );
}
