'use client';

import { useState } from 'react';
import { FiltrosAuditoria } from '../../../types';

interface FiltrosAuditoriaProps {
  filtros: FiltrosAuditoria;
  onFiltroChange: (key: keyof FiltrosAuditoria, value: string | number) => void;
  onAplicarFiltros: () => void;
  onLimpiarFiltros: () => void;
  loading?: boolean;
}

export function FiltrosAuditoriaComponent({ 
  filtros, 
  onFiltroChange, 
  onAplicarFiltros, 
  onLimpiarFiltros,
  loading = false 
}: FiltrosAuditoriaProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const acciones = [
    'LOGIN',
    'LOGOUT',
    'CREATE_USER',
    'UPDATE_USER',
    'DELETE_USER',
    'CREATE_PROVEEDOR',
    'UPDATE_PROVEEDOR',
    'DELETE_PROVEEDOR',
    'CREATE_EMPLEADO',
    'UPDATE_EMPLEADO',
    'DELETE_EMPLEADO',
    'PROCESS_NOMINA',
    'CREATE_SOLICITUD',
    'UPDATE_SOLICITUD',
    'DELETE_SOLICITUD',
    'UPDATE_CONFIG'
  ];

  const niveles = [
    { value: 'INFO', label: 'Información' },
    { value: 'WARNING', label: 'Advertencia' },
    { value: 'ERROR', label: 'Error' },
    { value: 'CRITICAL', label: 'Crítico' }
  ];

  return (
    <div className="bg-white shadow-sm rounded-lg p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">Filtros de Búsqueda</h3>
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
        >
          {showAdvanced ? 'Ocultar filtros avanzados' : 'Mostrar filtros avanzados'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Usuario */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Usuario
          </label>
          <input
            type="text"
            value={filtros.usuario || ''}
            onChange={(e) => onFiltroChange('usuario', e.target.value)}
            placeholder="Nombre o email del usuario"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>

        {/* Acción */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Acción
          </label>
          <select
            value={filtros.accion || ''}
            onChange={(e) => onFiltroChange('accion', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            <option value="">Todas las acciones</option>
            {acciones.map(accion => (
              <option key={accion} value={accion}>
                {accion.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())}
              </option>
            ))}
          </select>
        </div>

        {/* Fecha Desde */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Fecha Desde
          </label>
          <input
            type="date"
            value={filtros.fechaDesde || ''}
            onChange={(e) => onFiltroChange('fechaDesde', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>

        {showAdvanced && (
          <>
            {/* Fecha Hasta */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fecha Hasta
              </label>
              <input
                type="date"
                value={filtros.fechaHasta || ''}
                onChange={(e) => onFiltroChange('fechaHasta', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            {/* Nivel */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nivel
              </label>
              <select
                value={filtros.nivel || ''}
                onChange={(e) => onFiltroChange('nivel', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="">Todos los niveles</option>
                {niveles.map(nivel => (
                  <option key={nivel.value} value={nivel.value}>
                    {nivel.label}
                  </option>
                ))}
              </select>
            </div>

            {/* IP */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                IP
              </label>
              <input
                type="text"
                value={filtros.ip || ''}
                onChange={(e) => onFiltroChange('ip', e.target.value)}
                placeholder="192.168.1.1"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          </>
        )}
      </div>

      {/* Botones */}
      <div className="flex items-center justify-between mt-6">
        <div className="flex space-x-3">
          <button
            onClick={onAplicarFiltros}
            disabled={loading}
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
          >
            {loading ? 'Aplicando...' : 'Aplicar Filtros'}
          </button>
          <button
            onClick={onLimpiarFiltros}
            disabled={loading}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
          >
            Limpiar
          </button>
        </div>

        <div className="text-sm text-gray-500">
          Resultados por página: 
          <select
            value={filtros.limit || 20}
            onChange={(e) => onFiltroChange('limit', parseInt(e.target.value))}
            className="ml-2 px-2 py-1 border border-gray-300 rounded"
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>
      </div>
    </div>
  );
}