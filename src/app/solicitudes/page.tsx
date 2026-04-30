// HU-006: Página de Solicitudes de Pago - Sprint 3
'use client';

import { useAuth } from '../../contexts/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useSolicitudes, useToast } from '../../hooks';
import FormularioSolicitud from './components/FormularioSolicitud';
import TablaSolicitudes from './components/TablaSolicitudes';
import Toast from '../../components/ui/Toast';

function SolicitudesContent() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const fechaFiltro = searchParams.get('fecha');
  const estadoFiltro = searchParams.get('estado');
  const { solicitudes, loading, error, fetchSolicitudes } = useSolicitudes();
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [filtroEstado, setFiltroEstado] = useState<string>(estadoFiltro || '');
  const [filtroFecha, setFiltroFecha] = useState<string>(fechaFiltro || '');
  const { isVisible, message, showToast, hideToast } = useToast();

  useEffect(() => {
    if (fechaFiltro) {
      setFiltroFecha(fechaFiltro);
      // Crear fecha en UTC para evitar problemas de zona horaria
      const [year, month, day] = fechaFiltro.split('-').map(Number);
      const fecha = new Date(year, month - 1, day);
      showToast(`Mostrando solicitudes del ${fecha.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}`);
    }
    if (estadoFiltro) {
      setFiltroEstado(estadoFiltro);
      const estados: { [key: string]: string } = {
        'pendiente': 'pendientes',
        'revisado': 'aprobadas',
        'requiere_correccion': 'rechazadas'
      };
      showToast(`Mostrando solicitudes ${estados[estadoFiltro] || estadoFiltro}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fechaFiltro, estadoFiltro]);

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

  // Filtrar por estado y por fecha
  let solicitudesFiltradas = solicitudes;
  
  if (filtroEstado) {
    solicitudesFiltradas = solicitudesFiltradas.filter(s => s.estado === filtroEstado);
  }
  
  if (filtroFecha) {
    solicitudesFiltradas = solicitudesFiltradas.filter(s => {
      // Extraer solo la fecha (YYYY-MM-DD) sin hora para comparación exacta
      const fechaSolicitud = new Date(s.fechaSolicitud).toISOString().split('T')[0];
      return fechaSolicitud === filtroFecha;
    });
  }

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
            
            {filtroFecha && (
              <div className="flex items-center gap-2 bg-indigo-50 border border-indigo-200 rounded-md px-3 py-2">
                <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="text-sm text-indigo-700">
                  Filtrando por: {new Date(filtroFecha).toLocaleDateString('es-ES')}
                </span>
                <button
                  onClick={() => {
                    setFiltroFecha('');
                    router.push('/solicitudes');
                  }}
                  className="text-indigo-600 hover:text-indigo-800"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            )}
            
            {filtroEstado && estadoFiltro && (
              <div className="flex items-center gap-2 bg-purple-50 border border-purple-200 rounded-md px-3 py-2">
                <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
                <span className="text-sm text-purple-700">
                  Estado: {filtroEstado === 'pendiente' ? 'Pendientes' : filtroEstado === 'revisado' ? 'Aprobadas' : 'Rechazadas'}
                </span>
                <button
                  onClick={() => {
                    setFiltroEstado('');
                    const params = new URLSearchParams(window.location.search);
                    params.delete('estado');
                    router.push(`/solicitudes?${params.toString()}`);
                  }}
                  className="text-purple-600 hover:text-purple-800"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            )}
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

export default function SolicitudesPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
          <p className="mt-4 text-gray-600">Cargando...</p>
        </div>
      </div>
    }>
      <SolicitudesContent />
    </Suspense>
  );
}
