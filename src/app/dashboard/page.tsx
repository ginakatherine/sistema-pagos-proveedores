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
    montoRango: 0, montoMes: 0, montoAnio: 0, tendencia: [] as { mes: string; monto: number; solicitudes: number; fecha: string }[],
    fechaInicio: '', fechaFin: ''
  });
  const [loading, setLoading] = useState(true);
  const [rango, setRango] = useState<'hoy' | 'semana' | 'mes' | 'anio'>('hoy');

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || !user)) {
      router.push('/login');
    }
  }, [user, isLoading, isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated) cargarDatos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, rango]);

  // Auto-refresh cada 5 minutos (300000ms)
  useEffect(() => {
    if (isAuthenticated) {
      const intervalo = setInterval(() => {
        cargarDatos();
      }, 300000);
      
      return () => clearInterval(intervalo);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, rango]);

  const cargarDatos = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/dashboard/metricas?rango=${rango}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      
      if (data.success) {
        setStats({
          pendientes: data.data.solicitudesPendientes,
          aprobadas: data.data.solicitudesAprobadas,
          rechazadas: data.data.solicitudesRechazadas,
          pagadas: data.data.solicitudesPagadas,
          montoRango: data.data.montoTotalRango,
          montoMes: data.data.montoTotalMes,
          montoAnio: data.data.montoTotalAnio,
          tendencia: data.data.tendenciaSemanal,
          fechaInicio: data.data.fechaInicio,
          fechaFin: data.data.fechaFin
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

  const rangoTexto = {
    hoy: 'Hoy',
    semana: 'Esta Semana',
    mes: 'Este Mes',
    anio: 'Este Año'
  };

  return (
    <DashboardLayout>
      <div className="p-6">
        <div className="mb-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600 mt-2">Bienvenido, {user?.nombre}</p>
          </div>
          
          {/* Selector de Rango */}
          <div className="flex items-center gap-4">
            <div className="flex bg-white rounded-lg shadow p-1">
              {(['hoy', 'semana', 'mes', 'anio'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setRango(r)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    rango === r
                      ? 'bg-indigo-600 text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {rangoTexto[r]}
                </button>
              ))}
            </div>
            <button
              onClick={cargarDatos}
              className="p-2 bg-white rounded-lg shadow hover:bg-gray-50"
              title="Actualizar datos"
            >
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>
        </div>

        {/* Dashboard para Administrador - Vista completa */}
        {esAdmin && (
          <>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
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
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-2 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 rounded-2xl shadow-lg p-6 border-0">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800">Tendencia Semanal</h2>
            </div>
            <div className="flex items-end justify-between gap-3 h-56 bg-white/40 backdrop-blur rounded-xl p-4">
              {stats.tendencia.map((dia, i) => {
                const altura = (dia.solicitudes / maxTendencia) * 100;
                const diaNombre = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'][new Date(dia.fecha).getDay()];
                const fecha = new Date(dia.fecha);
                const esHoy = fecha.toDateString() === new Date().toDateString();
                
                return (
                  <button
                    key={i}
                    onClick={() => router.push(`/solicitudes?fecha=${dia.fecha}`)}
                    className="flex-1 flex flex-col items-center group cursor-pointer"
                    title={`${diaNombre}: ${dia.solicitudes} solicitudes - $${dia.monto.toLocaleString()}`}
                  >
                    <div className="w-full flex flex-col items-center justify-end h-full relative">
                      {/* Número encima de la barra */}
                      {dia.solicitudes > 0 && (
                        <div className="text-sm font-bold mb-2 text-gray-700 group-hover:text-indigo-600 transition-all transform group-hover:scale-110">
                          {dia.solicitudes}
                        </div>
                      )}
                      
                      {/* Barra con gradiente */}
                      <div 
                        className={`w-full rounded-t-xl transition-all duration-300 ease-out transform group-hover:scale-105 shadow-lg ${
                          esHoy 
                            ? 'bg-gradient-to-t from-emerald-500 via-emerald-400 to-emerald-300' 
                            : 'bg-gradient-to-t from-indigo-600 via-indigo-500 to-indigo-400 group-hover:from-purple-600 group-hover:via-purple-500 group-hover:to-purple-400'
                        }`}
                        style={{ 
                          height: `${Math.max(altura, 8)}%`,
                          minHeight: '16px'
                        }}
                      />
                      
                      {/* Tooltip mejorado */}
                      <div className="absolute bottom-full mb-3 hidden group-hover:block bg-gradient-to-br from-gray-900 to-gray-800 text-white text-sm rounded-xl py-3 px-4 whitespace-nowrap z-10 shadow-2xl border border-gray-700">
                        <div className="font-bold text-base mb-1">{diaNombre} {fecha.getDate()}</div>
                        <div className="flex items-center gap-2 text-gray-300">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          {dia.solicitudes} solicitudes
                        </div>
                        <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          ${dia.monto.toLocaleString()}
                        </div>
                        <div className="text-xs text-indigo-300 mt-1 border-t border-gray-700 pt-1">👆 Clic para ver detalles</div>
                        <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-gray-900"></div>
                      </div>
                    </div>
                    
                    {/* Etiqueta del día */}
                    <div className={`text-sm font-semibold mt-3 px-2 py-1 rounded-lg transition-all ${
                      esHoy 
                        ? 'text-emerald-700 bg-emerald-100' 
                        : 'text-gray-600 group-hover:text-indigo-700 group-hover:bg-indigo-100'
                    }`}>
                      {diaNombre}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-lg shadow-lg p-6 text-white">
            <h2 className="text-lg font-semibold mb-4">Resumen Financiero</h2>
            <div className="space-y-4">
              <div role="group" aria-labelledby="total-rango-label">
                <h3 id="total-rango-label" className="text-sm opacity-90 font-normal">Total {rangoTexto[rango]}</h3>
                <div className="text-3xl font-bold mt-1">${stats.montoRango.toLocaleString()}</div>
              </div>
              <div className="border-t border-indigo-400 pt-4" role="group" aria-labelledby="total-mes-label">
                <h3 id="total-mes-label" className="text-sm opacity-90 font-normal">Total Este Mes</h3>
                <div className="text-xl font-bold mt-1">${stats.montoMes.toLocaleString()}</div>
              </div>
              <div className="border-t border-indigo-400 pt-4" role="group" aria-labelledby="total-anio-label">
                <h3 id="total-anio-label" className="text-sm opacity-90 font-normal">Total Este Año</h3>
                <div className="text-xl font-bold mt-1">${stats.montoAnio.toLocaleString()}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-4">Distribución por Estado</h2>
            <div className="space-y-3">
              {[
                { estado: 'Pendiente', cantidad: stats.pendientes, color: '#FCD34D', estadoFiltro: 'pendiente' },
                { estado: 'Aprobado', cantidad: stats.aprobadas, color: '#34D399', estadoFiltro: 'revisado' },
                { estado: 'Rechazado', cantidad: stats.rechazadas, color: '#F87171', estadoFiltro: 'requiere_correccion' }
              ].map(item => {
                const porcentaje = total > 0 ? (item.cantidad / total) * 100 : 0;
                return (
                  <button
                    key={item.estado}
                    onClick={() => router.push(`/solicitudes?estado=${item.estadoFiltro}`)}
                    className="w-full text-left group transition-all hover:scale-[1.02]"
                  >
                    <div className="flex justify-between text-sm mb-2">
                      <span className="font-medium group-hover:text-indigo-600 transition-colors">{item.estado}</span>
                      <span className="text-gray-600 group-hover:text-indigo-600 transition-colors font-semibold">
                        {item.cantidad} ({porcentaje.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden shadow-inner">
                      <div 
                        className="h-4 rounded-full transition-all duration-500 ease-out relative overflow-hidden group-hover:shadow-lg" 
                        style={{ 
                          width: `${Math.max(porcentaje, 2)}%`, 
                          backgroundColor: item.color 
                        }}
                      >
                        {/* Efecto de brillo al hacer hover */}
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 group-hover:opacity-30 transform -skew-x-12 group-hover:animate-pulse"></div>
                      </div>
                    </div>
                  </button>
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
