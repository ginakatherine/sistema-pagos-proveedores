// HU-006: Tabla para visualización de solicitudes de pago
'use client';

import { useState } from 'react';
import { SolicitudPago } from '@/types';
import { tienePermiso } from '../../../utils/permisos';
import { useAuth } from '../../../contexts/AuthContext';

interface TablaSolicitudesProps {
  solicitudes: SolicitudPago[];
  loading: boolean;
  onEliminar?: (id: string) => void;
}

export default function TablaSolicitudes({ solicitudes, loading, onEliminar }: TablaSolicitudesProps) {
  const [solicitudSeleccionada, setSolicitudSeleccionada] = useState<SolicitudPago | null>(null);
  const { user } = useAuth();

  const handleEliminar = async (solicitud: SolicitudPago) => {
    if (solicitud.estado !== 'pendiente') {
      alert('Solo se pueden eliminar solicitudes pendientes');
      return;
    }

    if (!confirm(`¿Eliminar solicitud ${solicitud.numeroSolicitud}?`)) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/solicitudes?id=${solicitud._id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      const result = await response.json();

      if (response.ok) {
        if (onEliminar && solicitud._id) onEliminar(solicitud._id);
      } else {
        alert(`Error: ${result.message}`);
      }
    } catch {
      alert('Error al eliminar la solicitud');
    }
  };

  const formatearMonto = (monto: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(monto);
  };

  const formatearFecha = (fecha: Date | string) => {
    return new Date(fecha).toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const obtenerColorEstado = (estado: string) => {
    switch (estado) {
      case 'pendiente':
        return 'bg-yellow-100 text-yellow-800';
      case 'aprobado':
      case 'revisado':
        return 'bg-green-100 text-green-800';
      case 'rechazado':
      case 'requiere_correccion':
        return 'bg-red-100 text-red-800';
      case 'pagado':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const obtenerTextoEstado = (estado: string) => {
    switch (estado) {
      case 'pendiente':
        return 'Pendiente';
      case 'aprobado':
      case 'revisado':
        return 'Aprobada';
      case 'rechazado':
      case 'requiere_correccion':
        return 'Rechazada';
      case 'pagado':
        return 'Pagada';
      default:
        return 'Desconocido';
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow">
        <div className="p-6">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Cargando solicitudes...</p>
          </div>
        </div>
      </div>
    );
  }

  if (solicitudes.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="text-center py-8">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No hay solicitudes</h3>
          <p className="mt-1 text-sm text-gray-500">
            No se encontraron solicitudes de pago con los filtros aplicados.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Tabla con diseño profesional y limpio */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="min-w-full">
          <thead>
            <tr className="bg-gray-50/50 border-b border-gray-200">
              <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wide">Número Solicitud</th>
              <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wide">Proveedor</th>
              <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wide">Monto</th>
              <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wide">Descripción</th>
              <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wide">Fecha Vencimiento</th>
              <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wide">Estado</th>
              <th className="px-6 py-3.5 text-center text-xs font-medium text-gray-600 uppercase tracking-wide">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {solicitudes.map((solicitud) => (
              <tr key={solicitud._id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-6 py-4 text-sm text-gray-900 font-medium">
                  {solicitud.numeroSolicitud}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                  {typeof solicitud.proveedor === 'object' && solicitud.proveedor?.nombre 
                    ? `${solicitud.proveedor.nombre} - ${solicitud.proveedor.ruc}` 
                    : 'Sin proveedor'}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900 font-medium">
                  {formatearMonto(solicitud.monto)}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                  <div className="max-w-xs truncate" title={solicitud.descripcion}>
                    {solicitud.descripcion}
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                  {solicitud.fechaVencimiento ? (
                    formatearFecha(solicitud.fechaVencimiento)
                  ) : (
                    "Sin vencimiento"
                  )}
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-md bg-gray-100 text-gray-700">
                    {obtenerTextoEstado(solicitud.estado)}
                  </span>
                </td>
                <td className="px-6 py-4 text-center">
                  <div className="flex justify-center space-x-2">
                    {user && tienePermiso(user.rol, 'solicitudes', 'ver') && !tienePermiso(user.rol, 'solicitudes', 'editar') && (
                      <button 
                        className="inline-flex items-center justify-center w-8 h-8 bg-green-50 hover:bg-green-100 rounded transition-colors"
                        title="Ver detalles"
                        onClick={() => setSolicitudSeleccionada(solicitud)}
                      >
                        <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                          <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                        </svg>
                      </button>
                    )}
                    {user && tienePermiso(user.rol, 'solicitudes', 'editar') && (
                      <button 
                        className="inline-flex items-center justify-center w-8 h-8 bg-blue-50 hover:bg-blue-100 rounded transition-colors"
                        title="Editar"
                        onClick={() => setSolicitudSeleccionada(solicitud)}
                      >
                        <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.828-2.828z" />
                        </svg>
                      </button>
                    )}
                    {user && tienePermiso(user.rol, 'solicitudes', 'eliminar') && (
                      <button 
                        className="inline-flex items-center justify-center w-8 h-8 bg-red-50 hover:bg-red-100 rounded transition-colors"
                        title="Eliminar"
                        onClick={() => handleEliminar(solicitud)}
                      >
                        <svg className="w-4 h-4 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9zM4 5a2 2 0 012-2h8a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 112 0v4a1 1 0 11-2 0V9zm4 0a1 1 0 112 0v4a1 1 0 11-2 0V9z" clipRule="evenodd" />
                        </svg>
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal de detalles */}
      {solicitudSeleccionada && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-gray-100">
            <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 px-6 py-4 text-white relative">
              <h2 className="text-xl font-semibold">
                Detalles de Solicitud
              </h2>
              <button
                onClick={() => setSolicitudSeleccionada(null)}
                className="absolute top-4 right-4 text-white hover:text-gray-200 text-xl font-bold w-6 h-6 flex items-center justify-center rounded-full hover:bg-white hover:bg-opacity-20 transition-colors"
              >
                ×
              </button>
            </div>

            <div className="p-6">

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Número de Solicitud
                  </label>
                  <p className="text-lg font-semibold text-gray-900">
                    {solicitudSeleccionada.numeroSolicitud || `SOL-${solicitudSeleccionada._id?.slice(-6).toUpperCase()}`}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Estado
                  </label>
                  <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${obtenerColorEstado(solicitudSeleccionada.estado)}`}>
                    {obtenerTextoEstado(solicitudSeleccionada.estado)}
                  </span>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Proveedor
                  </label>
                  <p className="text-gray-900">
                    {typeof solicitudSeleccionada.proveedor === 'object' && solicitudSeleccionada.proveedor
                      ? `${solicitudSeleccionada.proveedor.nombre} - ${solicitudSeleccionada.proveedor.ruc}`
                      : 'Proveedor no encontrado'}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Monto
                  </label>
                  <p className="text-xl font-bold text-green-600">
                    {formatearMonto(solicitudSeleccionada.monto)}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Fecha de Solicitud
                  </label>
                  <p className="text-gray-900">
                    {formatearFecha(solicitudSeleccionada.fechaSolicitud)}
                  </p>
                </div>

                {solicitudSeleccionada.fechaVencimiento && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Fecha de Vencimiento
                    </label>
                    <p className="text-gray-900">
                      {formatearFecha(solicitudSeleccionada.fechaVencimiento)}
                    </p>
                  </div>
                )}
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descripción
                </label>
                <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">
                  {solicitudSeleccionada.descripcion}
                </p>
              </div>

              {solicitudSeleccionada.comentarios && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Comentarios
                  </label>
                  <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">
                    {solicitudSeleccionada.comentarios}
                  </p>
                </div>
              )}

              {solicitudSeleccionada.facturas && solicitudSeleccionada.facturas.length > 0 && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Facturas Adjuntas
                  </label>
                  <div className="space-y-2">
                    {solicitudSeleccionada.facturas.map((factura, index) => (
                      <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                        <div className="flex items-center">
                          <svg className="w-5 h-5 text-gray-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {factura.numeroFactura}
                            </p>
                            <p className="text-xs text-gray-500">
                              {factura.nombreArchivo} - {formatearFecha(factura.fechaSubida)}
                            </p>
                          </div>
                        </div>
                        <a
                          href={factura.urlArchivo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                        >
                          Ver Archivo
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer del modal */}
            <div className="bg-gray-50 px-6 py-4 flex justify-end border-t border-gray-200">
              <button
                onClick={() => setSolicitudSeleccionada(null)}
                className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-colors font-medium"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}