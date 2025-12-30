// HU-015: Módulo de Configuración del Sistema - Estructura Modular
'use client';

import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useConfiguracion } from '../../hooks/useConfiguracion';

// Importar componentes modulares
import GestionGeneral from './components/GestionGeneral';
import GestionUsuarios from './components/GestionUsuarios';
import ParametrosOperativos from './components/ParametrosOperativos';
import PersonalizacionInterfaz from './components/PersonalizacionInterfaz';
import GestionNotificaciones from './components/GestionNotificaciones';
import AuditoriaRegistro from './components/AuditoriaRegistro';

export default function ConfiguracionPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const { configuracion, loading } = useConfiguracion();
  const [seccionActiva, setSeccionActiva] = useState('general');

  const secciones = [
    { id: 'general', nombre: 'Gestión General', componente: GestionGeneral },
    { id: 'usuarios', nombre: 'Usuarios y Roles', componente: GestionUsuarios },
    { id: 'operativos', nombre: 'Parámetros Operativos', componente: ParametrosOperativos },
    { id: 'interfaz', nombre: 'Personalización', componente: PersonalizacionInterfaz },
    { id: 'notificaciones', nombre: 'Notificaciones', componente: GestionNotificaciones },
    { id: 'auditoria', nombre: 'Auditoría', componente: AuditoriaRegistro },
  ];

  useEffect(() => {
    if (isLoading) return;
    if (!user) router.push('/login');
    if (user?.rol !== 0) router.push('/dashboard');
  }, [user, isLoading, router]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  const SeccionActual = secciones.find(s => s.id === seccionActiva)?.componente || GestionGeneral;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Configuración del Sistema</h1>
            <p className="text-sm text-gray-600">Administración central del sistema</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden max-w-fit">
          <div className="px-6 py-4 bg-gradient-to-r from-gray-50 to-white border-b border-gray-200">
            <nav className="flex space-x-1">
              {secciones.map((seccion) => (
                <button
                  key={seccion.id}
                  onClick={() => setSeccionActiva(seccion.id)}
                  className={`px-4 py-3 rounded-lg text-sm font-semibold transition-all duration-300 whitespace-nowrap border ${
                    seccionActiva === seccion.id
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg transform scale-105'
                      : 'text-gray-700 hover:text-indigo-600 hover:bg-indigo-50 border-transparent hover:border-indigo-200 hover:shadow-md'
                  }`}
              >
                {seccion.nombre}
              </button>
            ))}
            </nav>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8">
          <SeccionActual configuracion={(configuracion as unknown as Record<string, unknown>) || {}} />
        </div>
      </div>
    </DashboardLayout>
  );
}