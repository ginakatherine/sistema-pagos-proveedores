// HU-015: Gestión General del Sistema
'use client';

import { useState } from 'react';

interface GestionGeneralProps {
  configuracion: Record<string, unknown>;
}

export default function GestionGeneral({ configuracion }: GestionGeneralProps) {
  const [datos, setDatos] = useState({
    nombreEmpresa: (configuracion?.nombreEmpresa as string) || '',
    ruc: (configuracion?.ruc as string) || '',
    direccion: (configuracion?.direccion as string) || '',
    telefono: (configuracion?.telefono as string) || '',
    emailCorporativo: (configuracion?.emailCorporativo as string) || '',
    nombreSistema: (configuracion?.nombreSistema as string) || 'Sistema de Pagos a Proveedores',
    monedaPrincipal: (configuracion?.monedaPrincipal as string) || 'USD',
    formatoFecha: (configuracion?.formatoFecha as string) || 'DD/MM/YYYY',
    zonaHoraria: (configuracion?.zonaHoraria as string) || 'America/Guayaquil'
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
        body: JSON.stringify(datos)
      });
      
      const result = await response.json();
      
      if (response.ok) {
        alert('Configuración guardada exitosamente');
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
        <h3 className="text-lg font-medium text-gray-900">Gestión General del Sistema</h3>
        <p className="text-sm text-gray-500">Información corporativa y parámetros básicos</p>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {/* Información Corporativa */}
        <div className="border border-gray-200 rounded-lg p-6">
          <h4 className="text-md font-medium text-gray-900 mb-4">Información Corporativa</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-black mb-1">Razón Social *</label>
              <input
                type="text"
                value={datos.nombreEmpresa}
                onChange={(e) => setDatos({...datos, nombreEmpresa: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-black mb-1">RUC/Identificación *</label>
              <input
                type="text"
                value={datos.ruc}
                onChange={(e) => setDatos({...datos, ruc: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-black mb-1">Dirección</label>
              <input
                type="text"
                value={datos.direccion}
                onChange={(e) => setDatos({...datos, direccion: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-black mb-1">Teléfono</label>
              <input
                type="tel"
                value={datos.telefono}
                onChange={(e) => setDatos({...datos, telefono: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-black mb-1">Email Corporativo</label>
              <input
                type="email"
                value={datos.emailCorporativo}
                onChange={(e) => setDatos({...datos, emailCorporativo: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Configuración del Sistema */}
        <div className="border border-gray-200 rounded-lg p-6">
          <h4 className="text-md font-medium text-gray-900 mb-4">Configuración del Sistema</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-black mb-1">Nombre del Sistema</label>
              <input
                type="text"
                value={datos.nombreSistema}
                onChange={(e) => setDatos({...datos, nombreSistema: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-black mb-1">Moneda Principal</label>
              <select
                value={datos.monedaPrincipal}
                onChange={(e) => setDatos({...datos, monedaPrincipal: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-indigo-500"
              >
                <option value="USD">Dólar (USD)</option>
                <option value="EUR">Euro (EUR)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-black mb-1">Formato de Fecha</label>
              <select
                value={datos.formatoFecha}
                onChange={(e) => setDatos({...datos, formatoFecha: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-indigo-500"
              >
                <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-6 border-t border-gray-200">
          <button
            type="submit"
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
          >
            Guardar Configuración
          </button>
        </div>
      </form>
    </div>
  );
}
