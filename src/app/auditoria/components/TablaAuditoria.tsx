'use client';

import { LogAuditoria } from '../../../types';

interface TablaAuditoriaProps {
  logs: LogAuditoria[];
  loading: boolean;
}

export function TablaAuditoria({ logs, loading }: TablaAuditoriaProps) {
  if (loading) {
    return (
      <div className="bg-white shadow-sm rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">
            Registro de Auditoría
          </h3>
        </div>
        <div className="p-6">
          <div className="animate-pulse space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="border-b border-gray-200 pb-4">
                <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-3/4 mb-1"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string | Date) => {
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    return date.toLocaleString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatAccion = (accion: string) => {
    return accion.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  const formatearEntidad = (entidad: string) => {
    return entidad.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  if (logs.length === 0) {
    return (
      <div className="bg-white shadow-sm rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">
            Registro de Auditoría
          </h3>
        </div>
        <div className="text-center py-12">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No hay registros</h3>
          <p className="mt-1 text-sm text-gray-500">
            No se encontraron registros de auditoría con los filtros aplicados.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-medium text-gray-900">
          Registro de Auditoría ({logs.length} registros)
        </h3>
      </div>

      {/* Vista de escritorio */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr className="bg-gray-50/50 border-b border-gray-200">
              <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wide">
                Fecha/Hora
              </th>
              <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wide">
                Usuario
              </th>
              <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wide">
                Acción
              </th>
              <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wide">
                Nivel
              </th>
              <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wide">
                IP
              </th>
              <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wide">
                Detalles
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {logs.map((log) => (
              <tr key={log._id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {formatDate(log.timestamp)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-8 w-8">
                      <div className="h-8 w-8 rounded-full bg-indigo-50 flex items-center justify-center">
                        <span className="text-xs font-medium text-indigo-700">
                          {log.usuario.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    </div>
                    <div className="ml-3">
                      <div className="text-sm font-medium text-gray-900">
                        {log.usuario}
                      </div>
                      <div className="text-sm text-gray-500">
                        {formatearEntidad(log.entidad)}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  {formatAccion(log.accion)}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                  {log.nivel || 'INFO'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                  {log.ip || 'N/A'}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700 max-w-xs truncate">
                  {log.detalles || `${formatAccion(log.accion)} en ${formatearEntidad(log.entidad)}`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Vista móvil */}
      <div className="lg:hidden">
        <div className="space-y-4 p-4">
          {logs.map((log) => (
            <div key={log._id} className="border rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center">
                    <span className="text-xs font-medium text-indigo-700">
                      {log.usuario.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {log.usuario}
                    </div>
                    <div className="text-xs text-gray-500">
                      {formatDate(log.timestamp)}
                    </div>
                  </div>
                </div>
                <span className="text-xs text-gray-700">
                  {log.nivel || 'INFO'}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-900">
                  {formatAccion(log.accion)}
                </span>
                <span className="text-xs text-gray-500">IP: {log.ip || 'N/A'}</span>
              </div>
              
              <div className="text-sm text-gray-600">
                {log.detalles || `${formatAccion(log.accion)} en ${formatearEntidad(log.entidad)}`}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}