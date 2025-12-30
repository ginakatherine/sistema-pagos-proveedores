// HU-006: Página de Solicitudes de Pago - Sprint 3
'use client';

import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useSolicitudes, useToast } from '../../hooks';
import FormularioSolicitud from './components/FormularioSolicitud';
import TablaSolicitudes from './components/TablaSolicitudes';
import Toast from '../../components/ui/Toast';

export default function SolicitudesPage() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const { solicitudes, loading, error, fetchSolicitudes } = useSolicitudes();
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [filtroEstado, setFiltroEstado] = useState<string>('');
  const { isVisible, message, showToast, hideToast } = useToast();

  const handleEliminarSolicitud = (id: string) => {
    // Mostrar mensaje de éxito
    console.log('Eliminando solicitud:', id);
    showToast('Solicitud eliminada exitosamente');
    // Recargar la lista después de eliminar
    fetchSolicitudes();
  };

  useEffect(() => {
    // Esperar a que termine la verificación de autenticación
    if (!isLoading) {
      if (!isAuthenticated || !user) {
        router.push('/login');
        return;
      }
    }
  }, [user, isLoading, isAuthenticated, router]);

  // Mostrar loading mientras se verifica la autenticación
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
          <p className="mt-4 text-gray-600">Verificando autenticación...</p>
        </div>
      </div>
    );
  }

  // Si no está autenticado, no mostrar nada (se redirigirá)
  if (!isAuthenticated || !user) {
    return null;
  }

  const solicitudesFiltradas = filtroEstado 
    ? solicitudes.filter(s => s.estado === filtroEstado)
    : solicitudes;

  const estadisticas = {
    total: solicitudes.length,
    pendientes: solicitudes.filter(s => s.estado === 'pendiente').length,
    aprobadas: solicitudes.filter(s => s.estado === 'aprobado').length,
    rechazadas: solicitudes.filter(s => s.estado === 'rechazado').length,
    pagadas: solicitudes.filter(s => s.estado === 'pagado').length,
  };

  return (
    <DashboardLayout>
      <div className="p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Solicitudes de Pago</h1>
            <p className="text-gray-600 mt-2">
              Gestiona las solicitudes de pago a proveedores
            </p>
          </div>
          <button
            onClick={() => setMostrarFormulario(true)}
            className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 hover:from-indigo-800 hover:via-indigo-700 hover:to-indigo-800 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-lg transition-all duration-200"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
            </svg>
            Nueva Solicitud
          </button>
        </div>

        {/* Estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
            <div>
              <p className="text-sm font-medium text-gray-600">Total</p>
              <p className="text-2xl font-semibold text-gray-900">{estadisticas.total}</p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
            <div>
              <p className="text-sm font-medium text-gray-600">Pendientes</p>
              <p className="text-2xl font-semibold text-gray-900">{estadisticas.pendientes}</p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
            <div>
              <p className="text-sm font-medium text-gray-600">Aprobadas</p>
              <p className="text-2xl font-semibold text-gray-900">{estadisticas.aprobadas}</p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
            <div>
              <p className="text-sm font-medium text-gray-600">Rechazadas</p>
              <p className="text-2xl font-semibold text-gray-900">{estadisticas.rechazadas}</p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
            <div>
              <p className="text-sm font-medium text-gray-600">Pagadas</p>
              <p className="text-2xl font-semibold text-gray-900">{estadisticas.pagadas}</p>
            </div>
          </div>
        </div>

        {/* Filtros */}
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="flex flex-wrap items-center gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Filtrar por estado:
              </label>
              <select
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Todos los estados</option>
                <option value="pendiente">Pendientes</option>
                <option value="aprobado">Aprobadas</option>
                <option value="rechazado">Rechazadas</option>
                <option value="pagado">Pagadas</option>
              </select>
            </div>
          </div>
        </div>

        {/* Mensajes de error */}
        {error && (
          <div className="mt-4 bg-gray-50 text-gray-900 p-3 rounded border border-gray-200">
            {error}
          </div>
        )}

        {/* Mensajes de éxito */}
        <Toast 
          message={message} 
          isVisible={isVisible} 
          onClose={hideToast} 
        />

        {/* Tabla de solicitudes */}
        <TablaSolicitudes 
          solicitudes={solicitudesFiltradas}
          loading={loading}
          onEliminar={handleEliminarSolicitud}
        />

        {/* Modal del formulario */}
        {mostrarFormulario && (
          <FormularioSolicitud
            onClose={() => setMostrarFormulario(false)}
            onSuccess={() => {
              setMostrarFormulario(false);
              fetchSolicitudes();
            }}
          />
        )}
      </div>
    </DashboardLayout>
  );
}
