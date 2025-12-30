// HU-017: Dashboard con Métricas
'use client';

import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';

export default function DashboardPage() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState({
    pendientes: 0, aprobadas: 0, rechazadas: 0, pagadas: 0,
    montoMes: 0, montoAnio: 0, tendencia: [] as { mes: string; monto: number; solicitudes: number; fecha: string }[]
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || !user)) {
      router.push('/login');
    }
  }, [user, isLoading, isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated) cargarDatos();
  }, [isAuthenticated]);

  const cargarDatos = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/dashboard/metricas', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      
      if (data.success) {
        setStats({
          pendientes: data.data.solicitudesPendientes,
          aprobadas: data.data.solicitudesAprobadas,
          rechazadas: data.data.solicitudesRechazadas,
          pagadas: data.data.solicitudesPagadas,
          montoMes: data.data.montoTotalMes,
          montoAnio: data.data.montoTotalAnio,
          tendencia: data.data.tendenciaSemanal
        });
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (isLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
          <p className="mt-4 text-gray-600">Cargando...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) return null;

  const total = stats.pendientes + stats.aprobadas + stats.rechazadas + stats.pagadas;
  const maxTendencia = Math.max(...stats.tendencia.map(d => d.solicitudes), 1);
  const esAdmin = user.rol === 0;
  const esSupervisor = user.rol === 2;
  const esUsuario = user.rol === 1;

  return (
    <DashboardLayout>
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-2">Bienvenido, {user?.nombre}</p>
        </div>

        {/* Dashboard para Administrador - Vista completa */}
        {esAdmin && (
          <>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow p-4 border border-gray-200" role="group" aria-labelledby="pendientes-label">
            <h2 id="pendientes-label" className="text-sm font-medium text-gray-600">Pendientes</h2>
            <div className="text-2xl font-semibold text-gray-900">{stats.pendientes}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4 border border-gray-200" role="group" aria-labelledby="aprobadas-label">
            <h2 id="aprobadas-label" className="text-sm font-medium text-gray-600">Aprobadas</h2>
            <div className="text-2xl font-semibold text-gray-900">{stats.aprobadas}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4 border border-gray-200" role="group" aria-labelledby="rechazadas-label">
            <h2 id="rechazadas-label" className="text-sm font-medium text-gray-600">Rechazadas</h2>
            <div className="text-2xl font-semibold text-gray-900">{stats.rechazadas}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4 border border-gray-200" role="group" aria-labelledby="pagadas-label">
            <h2 id="pagadas-label" className="text-sm font-medium text-gray-600">Pagadas</h2>
            <div className="text-2xl font-semibold text-gray-900">{stats.pagadas}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-2 bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-4">Tendencia Semanal</h2>
            <div className="flex items-end justify-between gap-2 h-48">
              {stats.tendencia.map((dia, i) => {
                const altura = (dia.solicitudes / maxTendencia) * 100;
                const diaNombre = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'][new Date(dia.fecha).getDay()];
                return (
                  <div key={i} className="flex-1 flex flex-col items-center">
                    <div className="w-full flex flex-col items-center justify-end h-full">
                      <div className="text-xs font-medium mb-1">{dia.solicitudes}</div>
                      <div className="w-full bg-indigo-500 rounded-t hover:bg-indigo-600" style={{ height: `${altura}%` }} />
                    </div>
                    <div className="text-xs text-gray-600 mt-2">{diaNombre}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-lg shadow-lg p-6 text-white">
            <h2 className="text-lg font-semibold mb-4">Resumen Financiero</h2>
            <div className="space-y-4">
              <div role="group" aria-labelledby="total-mes-label">
                <h3 id="total-mes-label" className="text-sm opacity-90 font-normal">Total Este Mes</h3>
                <div className="text-3xl font-bold mt-1">${stats.montoMes.toLocaleString()}</div>
              </div>
              <div className="border-t border-indigo-400 pt-4" role="group" aria-labelledby="total-anio-label">
                <h3 id="total-anio-label" className="text-sm opacity-90 font-normal">Total Este Año</h3>
                <div className="text-2xl font-bold mt-1">${stats.montoAnio.toLocaleString()}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-4">Distribución por Estado</h2>
            <div className="space-y-3">
              {[
                { estado: 'Pendiente', cantidad: stats.pendientes, color: '#FCD34D' },
                { estado: 'Aprobado', cantidad: stats.aprobadas, color: '#34D399' },
                { estado: 'Rechazado', cantidad: stats.rechazadas, color: '#F87171' },
                { estado: 'Pagado', cantidad: stats.pagadas, color: '#60A5FA' }
              ].map(item => {
                const porcentaje = total > 0 ? (item.cantidad / total) * 100 : 0;
                return (
                  <div key={item.estado}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium">{item.estado}</span>
                      <span className="text-gray-600">{item.cantidad} ({porcentaje.toFixed(1)}%)</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div className="h-3 rounded-full" style={{ width: `${porcentaje}%`, backgroundColor: item.color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-4">Acciones Rápidas</h2>
            <div className="space-y-3">
              <button onClick={() => router.push('/usuarios')} aria-label="Gestionar usuarios del sistema" className="w-full p-4 text-left bg-blue-50 rounded-lg hover:bg-blue-100">
                <h3 className="font-medium text-gray-900">Gestionar Usuarios</h3>
                <p className="text-sm text-gray-600 mt-1">Administrar usuarios del sistema</p>
              </button>
              <button onClick={() => router.push('/reportes')} aria-label="Ver reportes y estadísticas" className="w-full p-4 text-left bg-purple-50 rounded-lg hover:bg-purple-100">
                <h3 className="font-medium text-gray-900">Ver Reportes</h3>
                <p className="text-sm text-gray-600 mt-1">Consultar estadísticas y reportes</p>
              </button>
            </div>
          </div>
        </div>
        </>
        )}

        {/* Dashboard para Supervisor */}
        {esSupervisor && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow p-4 border border-gray-200" role="group" aria-labelledby="validar-label">
                <h2 id="validar-label" className="text-sm font-medium text-gray-600">Por Validar</h2>
                <div className="text-2xl font-semibold text-gray-900">{stats.pendientes}</div>
              </div>
              <div className="bg-white rounded-lg shadow p-4 border border-gray-200" role="group" aria-labelledby="validadas-label">
                <h2 id="validadas-label" className="text-sm font-medium text-gray-600">Validadas</h2>
                <div className="text-2xl font-semibold text-gray-900">{stats.aprobadas}</div>
              </div>
              <div className="bg-white rounded-lg shadow p-4 border border-gray-200" role="group" aria-labelledby="rechazadas-sup-label">
                <h2 id="rechazadas-sup-label" className="text-sm font-medium text-gray-600">Rechazadas</h2>
                <div className="text-2xl font-semibold text-gray-900">{stats.rechazadas}</div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-4">Acciones Principales</h2>
              <div className="space-y-3">
                <button onClick={() => router.push('/solicitudes/validar')} aria-label="Validar solicitudes pendientes" className="w-full p-4 text-left bg-yellow-50 rounded-lg hover:bg-yellow-100">
                  <h3 className="font-medium text-gray-900">Validar Solicitudes</h3>
                  <p className="text-sm text-gray-600 mt-1">{stats.pendientes} solicitudes pendientes de validación</p>
                </button>
                <button onClick={() => router.push('/calendario')} aria-label="Ver calendario de pagos" className="w-full p-4 text-left bg-blue-50 rounded-lg hover:bg-blue-100">
                  <h3 className="font-medium text-gray-900">Ver Calendario</h3>
                  <p className="text-sm text-gray-600 mt-1">Planificación de pagos</p>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Dashboard para Usuario */}
        {esUsuario && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow p-4 border border-gray-200" role="group" aria-labelledby="mis-solicitudes-label">
                <h2 id="mis-solicitudes-label" className="text-sm font-medium text-gray-600">Mis Solicitudes</h2>
                <div className="text-2xl font-semibold text-gray-900">{total}</div>
              </div>
              <div className="bg-white rounded-lg shadow p-4 border border-gray-200" role="group" aria-labelledby="pendientes-user-label">
                <h2 id="pendientes-user-label" className="text-sm font-medium text-gray-600">Pendientes</h2>
                <div className="text-2xl font-semibold text-gray-900">{stats.pendientes}</div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-4">Acciones Rápidas</h2>
              <div className="space-y-3">
                <button onClick={() => router.push('/solicitudes')} aria-label="Crear nueva solicitud de pago" className="w-full p-4 text-left bg-green-50 rounded-lg hover:bg-green-100">
                  <h3 className="font-medium text-gray-900">Nueva Solicitud</h3>
                  <p className="text-sm text-gray-600 mt-1">Crear una solicitud de pago</p>
                </button>
                <button onClick={() => router.push('/solicitudes')} aria-label="Ver mis solicitudes de pago" className="w-full p-4 text-left bg-blue-50 rounded-lg hover:bg-blue-100">
                  <h3 className="font-medium text-gray-900">Mis Solicitudes</h3>
                  <p className="text-sm text-gray-600 mt-1">Ver estado de mis solicitudes</p>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
