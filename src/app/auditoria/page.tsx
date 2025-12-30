// HU-014: Página de Auditoría del Sistema - Sprint 3
'use client';

import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAuditoria } from '../../hooks/useAuditoria';
import { UserRole, FiltrosAuditoria, LogAuditoria } from '../../types';
import { tieneAccesoAPagina, tienePermiso } from '../../utils/permisos';

export default function AuditoriaPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { logs, loading, error, pagination, fetchLogs, exportarLogs } = useAuditoria();
  
  const [filtros, setFiltros] = useState<FiltrosAuditoria>({
    page: 1,
    limit: 20
  });
  const [exportando, setExportando] = useState(false);

  const handleFetchLogs = useCallback(() => {
    if (user && user.rol === UserRole.ADMIN) {
      fetchLogs(filtros);
    }
  }, [user, fetchLogs, filtros]);

  useEffect(() => {
    if (!user) return;
    if (user.rol !== undefined && !tieneAccesoAPagina(user.rol, 'auditoria')) {
      router.push('/dashboard');
      return;
    }
    handleFetchLogs();
  }, [user, router, handleFetchLogs]);

  if (!user || (user.rol !== undefined && !tieneAccesoAPagina(user.rol, 'auditoria'))) {
    return null;
  }

  const handleFiltroChange = (key: keyof FiltrosAuditoria, value: string | number) => {
    setFiltros(prev => ({
      ...prev,
      [key]: value,
      page: key !== 'page' ? 1 : (typeof value === 'string' ? parseInt(value) : value)
    }));
  };

  const handleExportar = async () => {
    try {
      setExportando(true);
      const logsExportados = await exportarLogs(filtros);
      
      // Crear CSV
      const headers = ['Fecha', 'Usuario', 'Acción', 'Entidad', 'ID', 'IP'];
      const rows = logsExportados.map((log: LogAuditoria) => [
        new Date(log.timestamp).toLocaleString('es-CO'),
        log.usuario,
        log.accion,
        log.entidad,
        log.entidadId,
        log.ip || 'N/A'
      ]);
      
      const csvContent = '\uFEFF' + [headers, ...rows]
        .map(row => row.map((field: string | number | Date) => `"${field}"`).join(','))
        .join('\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `logs_auditoria_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      // Error silencioso
    } finally {
      setExportando(false);
    }
  };

  const formatearFecha = (fecha: Date | string) => {
    return new Date(fecha).toLocaleString('es-CO', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatearAccion = (accion: string) => {
    return accion
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, l => l.toUpperCase());
  };

  const formatearEntidad = (entidad: string) => {
    return entidad
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, l => l.toUpperCase());
  };

  return (
    <DashboardLayout>
      <div className="p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Auditoría del Sistema</h1>
            <p className="text-gray-600 mt-2">Monitoreo de actividades del sistema</p>
          </div>
          {user && tienePermiso(user.rol, 'auditoria', 'ver') && (
            <button
              onClick={handleExportar}
              disabled={exportando}
              className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 hover:from-indigo-800 hover:via-indigo-700 hover:to-indigo-800 text-white px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50 shadow-lg transition-all duration-200"
            >
              {exportando ? (
                <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              )}
              {exportando ? 'Exportando...' : 'Exportar'}
            </button>
          )}
        </div>

        {/* Filtros */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Filtros</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Usuario</label>
              <input
                type="text"
                placeholder="Email del usuario"
                value={filtros.usuario || ''}
                onChange={(e) => handleFiltroChange('usuario', e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Acción</label>
              <select
                value={filtros.accion || ''}
                onChange={(e) => handleFiltroChange('accion', e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Todas</option>
                <option value="CREAR_SOLICITUD">Crear Solicitud</option>
                <option value="ACTUALIZAR_SOLICITUD">Actualizar Solicitud</option>
                <option value="CREAR_PROVEEDOR">Crear Proveedor</option>
                <option value="LOGIN">Login</option>
                <option value="SUBIR_FACTURA">Subir Factura</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Fecha Desde</label>
              <input
                type="date"
                value={filtros.fechaDesde || ''}
                onChange={(e) => handleFiltroChange('fechaDesde', e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Registros</label>
              <select
                value={filtros.limit || 20}
                onChange={(e) => handleFiltroChange('limit', parseInt(e.target.value))}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>
          </div>
          
          <div className="mt-4">
            <button
              onClick={() => setFiltros({ page: 1, limit: 20 })}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg"
            >
              Limpiar Filtros
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mt-4 bg-gray-50 text-gray-900 p-3 rounded border border-gray-200">
            {error}
          </div>
        )}

        {/* Tabla */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium text-gray-900">Logs de Auditoría</h3>
              {pagination && (
                <span className="text-sm text-gray-500">
                  Página {pagination.page} de {pagination.totalPages} ({pagination.total} total)
                </span>
              )}
            </div>
          </div>

          {loading ? (
            <div className="p-6">
              <div className="animate-pulse space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-4 bg-gray-200 rounded"></div>
                ))}
              </div>
            </div>
          ) : logs.length === 0 ? (
            <div className="p-6 text-center">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">No hay logs</h3>
              <p className="mt-1 text-sm text-gray-500">No se encontraron registros.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Usuario</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acción</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Entidad</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">IP</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {logs.map((log) => (
                    <tr key={log._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatearFecha(log.timestamp)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {log.usuario}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`text-sm font-medium ${obtenerColorAccion(log.accion)}`}>
                          {formatearAccion(log.accion)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{formatearEntidad(log.entidad)}</div>
                        <div className="text-xs text-gray-500 truncate max-w-20">{log.entidadId}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {log.ip || 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Paginación */}
          {pagination && pagination.totalPages > 1 && (
            <div className="bg-white px-4 py-3 border-t border-gray-200 flex items-center justify-between">
              <div className="flex-1 flex justify-between sm:hidden">
                <button
                  onClick={() => handleFiltroChange('page', Math.max(1, pagination.page - 1))}
                  disabled={!pagination.hasPrev}
                  className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                >
                  Anterior
                </button>
                <button
                  onClick={() => handleFiltroChange('page', Math.min(pagination.totalPages, pagination.page + 1))}
                  disabled={!pagination.hasNext}
                  className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                >
                  Siguiente
                </button>
              </div>
              <div className="hidden sm:flex sm:items-center sm:justify-between w-full">
                <p className="text-sm text-gray-700">
                  Mostrando {(pagination.page - 1) * pagination.limit + 1} a {Math.min(pagination.page * pagination.limit, pagination.total)} de {pagination.total} resultados
                </p>
                <div className="flex space-x-1">
                  <button
                    onClick={() => handleFiltroChange('page', Math.max(1, pagination.page - 1))}
                    disabled={!pagination.hasPrev}
                    className="px-3 py-1 border rounded text-sm disabled:opacity-50"
                  >
                    ‹
                  </button>
                  <span className="px-3 py-1 bg-indigo-50 border border-indigo-500 text-indigo-600 rounded text-sm">
                    {pagination.page}
                  </span>
                  <button
                    onClick={() => handleFiltroChange('page', Math.min(pagination.totalPages, pagination.page + 1))}
                    disabled={!pagination.hasNext}
                    className="px-3 py-1 border rounded text-sm disabled:opacity-50"
                  >
                    ›
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}