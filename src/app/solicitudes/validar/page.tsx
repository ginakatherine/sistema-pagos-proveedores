// HU-008: Página de validación de solicitudes para supervisores - Sprint 4
'use client';

import { useAuth } from '../../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import { useSolicitudes, useToast } from '../../../hooks';
import ValidacionSolicitud from '../components/ValidacionSolicitud';
import Toast from '../../../components/ui/Toast';
import { SolicitudPago, EstadoSolicitud } from '../../../types';

export default function ValidarSolicitudesPage() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const { solicitudes, loading, fetchSolicitudes } = useSolicitudes();
  const [solicitudSeleccionada, setSolicitudSeleccionada] = useState<SolicitudPago | null>(null);
  const [exportando, setExportando] = useState(false);
  const { isVisible, message, showToast, hideToast } = useToast();

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated || !user) {
        router.push('/login');
        return;
      }
      // Solo supervisores pueden acceder
      if (user.rol !== 2) {
        router.push('/dashboard');
        return;
      }
      
      // Cargar solicitudes al montar el componente
      fetchSolicitudes();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, isLoading, isAuthenticated, router]);

  // Validar solicitud con comentarios
  const handleValidarSolicitud = async (id: string, estado: string, comentarios: string) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        showToast('No hay token de autenticación');
        return;
      }

      const response = await fetch(`/api/solicitudes/${id}/validar`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ estado, comentarios })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Error al validar solicitud');
      }

      await response.json();
      showToast(`Solicitud ${estado.toLowerCase()} exitosamente`);
      
      // Notificar resultado al solicitante (mostrado en toast)
      setTimeout(() => {
        showToast(`Notificación enviada al solicitante`);
      }, 2000);

      fetchSolicitudes(); // Recargar lista
    } catch (error) {
      showToast('Error al validar la solicitud');
      console.error('Error:', error);
    }
  };

  // Exportar solicitudes validadas para gestión externa
  const handleExportarSolicitudes = async () => {
    setExportando(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        showToast('No hay token de autenticación');
        return;
      }

      const response = await fetch('/api/solicitudes/exportar', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) throw new Error('Error al exportar');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `solicitudes_validadas_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      showToast('Solicitudes exportadas exitosamente');
    } catch (error) {
      showToast('Error al exportar solicitudes');
      console.error('Error:', error);
    } finally {
      setExportando(false);
    }
  };

  if (isLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando...</p>
        </div>
      </div>
    );
  }

  // Validar que solicitudes existe y es un array
  const solicitudesArray = Array.isArray(solicitudes) ? solicitudes : [];
  const solicitudesPendientes = solicitudesArray.filter(s => s?.estado === EstadoSolicitud.PENDIENTE);
  const solicitudesValidadas = solicitudesArray.filter(s => 
    s?.estado === EstadoSolicitud.REVISADO || s?.estado === EstadoSolicitud.REQUIERE_CORRECCION
  );

  // Debug temporal
  console.log('Debug - Total solicitudes:', solicitudesArray.length);
  console.log('Debug - Estados encontrados:', solicitudesArray.map(s => s?.estado));
  console.log('Debug - EstadoSolicitud.PENDIENTE:', EstadoSolicitud.PENDIENTE);
  console.log('Debug - Solicitudes pendientes:', solicitudesPendientes.length);

  return (
    <DashboardLayout>
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Validación de Solicitudes</h1>
            <p className="text-gray-600">Revisar y validar solicitudes de proveedores</p>
          </div>
          <button
            onClick={handleExportarSolicitudes}
            disabled={exportando || solicitudesValidadas.length === 0}
            className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 hover:from-indigo-800 hover:via-indigo-700 hover:to-indigo-800 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-lg transition-all duration-200 disabled:opacity-50"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            {exportando ? 'Exportando...' : 'Exportar Validadas'}
          </button>
        </div>

        {/* Estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-medium text-gray-700">Pendientes</h3>
            <p className="text-3xl font-bold text-gray-900">{solicitudesPendientes.length}</p>
          </div>
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-medium text-gray-700">Validadas</h3>
            <p className="text-3xl font-bold text-gray-900">{solicitudesValidadas.length}</p>
          </div>
        </div>

        {/* Tabla de solicitudes pendientes */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Solicitudes Pendientes de Validación</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Solicitud
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Proveedor
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Monto
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Fecha
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {solicitudesPendientes.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                      No hay solicitudes pendientes de validación
                    </td>
                  </tr>
                ) : (
                  solicitudesPendientes.map((solicitud) => (
                    <tr key={solicitud._id || Math.random()}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {solicitud.numeroSolicitud || 'Sin número'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {typeof solicitud.proveedor === 'object' && solicitud.proveedor ? solicitud.proveedor.nombre : 'Sin proveedor'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        ${solicitud.monto?.toLocaleString() || '0'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {solicitud.fechaSolicitud ? new Date(solicitud.fechaSolicitud).toLocaleDateString() : 'Sin fecha'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => setSolicitudSeleccionada(solicitud)}
                          className="text-indigo-600 hover:text-indigo-900"
                        >
                          Validar
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal de validación */}
        {solicitudSeleccionada && (
          <ValidacionSolicitud
            solicitud={solicitudSeleccionada}
            onValidar={handleValidarSolicitud}
            onCerrar={() => setSolicitudSeleccionada(null)}
          />
        )}

        {/* Toast notifications */}
        <Toast message={message} isVisible={isVisible} onClose={hideToast} />
      </div>
    </DashboardLayout>
  );
}