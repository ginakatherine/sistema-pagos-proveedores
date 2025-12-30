// HU-001, HU-002, HU-003, HU-011: Layout con navegación lateral y funcionalidad de logout
'use client';

import { useAuth } from '../../contexts/AuthContext';
import { ReactNode } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { tieneAccesoAPagina } from '../../utils/permisos';
import CampanaNotificaciones from './CampanaNotificaciones';

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user, logout, isLoggingOut } = useAuth();
  const router = useRouter();

  // HU-003: Función para cerrar sesión
  const handleLogout = () => {
    logout();
  };

  // Función para navegación programática
  const handleNavigation = (path: string) => {
    router.push(path);
  };

  // Mostrar mensaje de cerrar sesión
  if (isLoggingOut) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-lg text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Cerrando sesión...</h2>
          <p className="text-gray-600">Por favor espere, está siendo redirigido</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar fijo con diseño elegante */}
      <aside className="w-64 bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 text-white fixed h-screen overflow-y-auto shadow-2xl">
        {/* Header del sidebar */}
        <div className="p-6 border-b border-indigo-700/50">
          <h1 className="text-xl font-bold text-white text-center">Inmoconstrucciones</h1>
          <p className="text-indigo-200 text-sm mt-1 text-center">Sistema de Pagos</p>
        </div>

        {/* Logo */}
        <div className="py-6 flex justify-center border-b border-indigo-700/50">
          <div className="w-28 h-28 rounded-lg overflow-hidden shadow-lg ring-2 ring-indigo-400/30">
            <Image 
              src="/imagenes/logoIc.png" 
              alt="Logo Inmoconstrucciones" 
              width={112} 
              height={112} 
              className="object-cover"
            />
          </div>
        </div>

        {/* Navegación */}
        <nav className="py-6">
          <ul className="space-y-1 px-3">
            <li>
              <button 
                onClick={() => handleNavigation('/dashboard')}
                className="w-full text-left flex items-center gap-3 px-4 py-3 text-white hover:bg-indigo-700/50 rounded-lg transition-all duration-200 group"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                <span className="font-medium">Dashboard</span>
              </button>
            </li>
            <li>
              <button 
                onClick={() => handleNavigation('/proveedores')}
                className="w-full text-left flex items-center gap-3 px-4 py-3 text-white hover:bg-indigo-700/50 rounded-lg transition-all duration-200 group"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                <span className="font-medium">Proveedores</span>
              </button>
            </li>
            {user?.rol !== undefined && tieneAccesoAPagina(user.rol, 'empleados') && (
                <li>
                  <button 
                    onClick={() => handleNavigation('/empleados')}
                    className="w-full text-left flex items-center gap-3 px-4 py-3 text-white hover:bg-indigo-700/50 rounded-lg transition-all duration-200 group"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                    <span className="font-medium">Empleados</span>
                  </button>
                </li>
            )}
            {user?.rol !== undefined && tieneAccesoAPagina(user.rol, 'nomina') && (
                <li>
                  <button 
                    onClick={() => handleNavigation('/nomina')}
                    className="w-full text-left flex items-center gap-3 px-4 py-3 text-white hover:bg-indigo-700/50 rounded-lg transition-all duration-200 group"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="font-medium">Nómina</span>
                  </button>
                </li>
            )}
            <li>
              <button 
                onClick={() => handleNavigation('/solicitudes')}
                className="w-full text-left flex items-center gap-3 px-4 py-3 text-white hover:bg-indigo-700/50 rounded-lg transition-all duration-200 group"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span className="font-medium">Solicitudes</span>
              </button>
            </li>
            {/* HU-008: Enlace a validación de solicitudes solo para supervisores */}
            {user?.rol === 2 && (
              <li>
                <button 
                  onClick={() => handleNavigation('/solicitudes/validar')}
                  className="w-full text-left flex items-center gap-3 px-4 py-3 text-white hover:bg-indigo-700/50 rounded-lg transition-all duration-200 group"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="font-medium">Validar Solicitudes</span>
                </button>
              </li>
            )}
            {/* HU-016: Enlace al calendario */}
            <li>
              <button 
                onClick={() => handleNavigation('/calendario')}
                className="w-full text-left flex items-center gap-3 px-4 py-3 text-white hover:bg-indigo-700/50 rounded-lg transition-all duration-200 group"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="font-medium">Calendario</span>
              </button>
            </li>
            {/* HU-011: Enlace a notificaciones */}
            <li>
              <button 
                onClick={() => handleNavigation('/notificaciones')}
                className="w-full text-left flex items-center gap-3 px-4 py-3 text-white hover:bg-indigo-700/50 rounded-lg transition-all duration-200 group"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                <span className="font-medium">Notificaciones</span>
              </button>
            </li>
            {user?.rol !== undefined && tieneAccesoAPagina(user.rol, 'usuarios') && (
              <li>
                <button 
                  onClick={() => handleNavigation('/usuarios')}
                  className="w-full text-left flex items-center gap-3 px-4 py-3 text-white hover:bg-indigo-700/50 rounded-lg transition-all duration-200 group"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span className="font-medium">Usuarios</span>
                </button>
              </li>
            )}
            {user?.rol !== undefined && tieneAccesoAPagina(user.rol, 'auditoria') && (
              <li>
                <button 
                  onClick={() => handleNavigation('/auditoria')}
                  className="w-full text-left flex items-center gap-3 px-4 py-3 text-white hover:bg-indigo-700/50 rounded-lg transition-all duration-200 group"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                  </svg>
                  <span className="font-medium">Auditoría</span>
                </button>
              </li>
            )}
            {/* HU-010: Reportes estadísticos solo para administradores */}
            {user?.rol === 0 && (
              <li>
                <button 
                  onClick={() => handleNavigation('/reportes')}
                  className="w-full text-left flex items-center gap-3 px-4 py-3 text-white hover:bg-indigo-700/50 rounded-lg transition-all duration-200 group"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  <span className="font-medium">Reportes</span>
                </button>
              </li>
            )}
            {user?.rol !== undefined && tieneAccesoAPagina(user.rol, 'configuracion') && (
              <li>
                <button 
                  onClick={() => handleNavigation('/configuracion')}
                  className="w-full text-left flex items-center gap-3 px-4 py-3 text-white hover:bg-indigo-700/50 rounded-lg transition-all duration-200 group"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span className="font-medium">Configuración</span>
                </button>
              </li>
            )}
          </ul>
        </nav>

        {/* Footer del sidebar con info del usuario */}
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-indigo-950/50 border-t border-indigo-700/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center">
              <span className="text-sm font-bold">{user?.nombre?.charAt(0).toUpperCase()}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.nombre}</p>
              <p className="text-xs text-indigo-300 truncate">{user?.email}</p>
            </div>
          </div>
        </div>
      </aside>
      
      {/* Contenido principal con margen izquierdo para compensar el sidebar fijo */}
      <div className="flex-1 ml-64">
        {/* Header mejorado y elegante */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="px-8 py-4 flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-1 bg-indigo-600 rounded-full"></div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Dashboard</h2>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {/* HU-011: Campana de notificaciones */}
              <CampanaNotificaciones />

              {/* Info del usuario */}
              <div className="flex items-center gap-3 px-3 py-2 rounded-lg">
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{user?.nombre}</p>
                  <p className="text-xs text-gray-500">
                    {user?.rol === 0 ? 'Admin' : user?.rol === 1 ? 'Usuario' : 'Supervisor'}
                  </p>
                </div>
                <div className="w-9 h-9 rounded-full bg-gray-700 flex items-center justify-center text-white text-sm font-medium">
                  {user?.nombre?.charAt(0).toUpperCase()}
                </div>
              </div>
              
              {/* Botón de cerrar sesión */}
              <button 
                onClick={handleLogout} 
                className="flex items-center gap-2 px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLoggingOut}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span className="text-sm font-medium">{isLoggingOut ? 'Cerrando...' : 'Cerrar Sesión'}</span>
              </button>
            </div>
          </div>
        </header>
        <main className="p-8 bg-gray-50">{children}</main>
      </div>
    </div>
  );
}
