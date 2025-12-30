// HU-012, HU-013: Gestión integral de nómina y consulta de historial
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useToast } from '../../hooks';
import FormularioNomina from './components/FormularioNomina';
import TablaNominas from './components/TablaNominas';
import ModalDetallesNomina from './components/ModalDetallesNomina';
import Toast from '../../components/ui/Toast';
import { tienePermiso } from '../../utils/permisos';

export default function NominaPage() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const [nominas, setNominas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [nominaSeleccionada, setNominaSeleccionada] = useState<any>(null);
  const { isVisible, message, showToast, hideToast } = useToast();

  const cargarNominas = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch('/api/nomina', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      const data = await response.json();
      if (data.success) {
        setNominas(data.data || []);
      }
    } catch (error) {
      console.error('Error al cargar nóminas:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVerDetalles = (nomina: any) => {
    setNominaSeleccionada(nomina);
  };

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated || !user) {
        router.push('/login');
        return;
      }
      cargarNominas();
    }
  }, [user, isLoading, isAuthenticated, router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!isAuthenticated || !user) return null;

  return (
    <DashboardLayout>
      <div className="p-6">
        <Toast message={message} isVisible={isVisible} onClose={hideToast} />

        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gestión de Nóminas</h1>
            <p className="text-gray-600 mt-2">
              Administra el procesamiento de nóminas y pagos del personal
            </p>
          </div>
          {user && tienePermiso(user.rol, 'nomina', 'crear') && (
            <button
              onClick={() => setMostrarFormulario(true)}
              className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 hover:from-indigo-800 hover:via-indigo-700 hover:to-indigo-800 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-lg transition-all duration-200"
            >
              Procesar Nómina
            </button>
          )}
        </div>

        {/* Estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-1 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
            <div>
              <p className="text-sm font-medium text-gray-600">Total de Nóminas Procesadas</p>
              <p className="text-2xl font-semibold text-gray-900">{nominas.length}</p>
            </div>
          </div>
        </div>

        {/* Navegación */}
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="flex flex-wrap items-center justify-end gap-4">
            <button
              onClick={() => router.push('/nomina/historial')}
              className="bg-white border border-gray-300 hover:bg-gray-50 hover:border-gray-400 text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm transition-all duration-200"
            >
              Ver Historial
            </button>
          </div>
        </div>

        {/* Tabla de nóminas */}
        <TablaNominas 
          nominas={nominas}
          loading={loading}
          onVerDetalles={handleVerDetalles}
        />

        {/* Modal del formulario */}
        {mostrarFormulario && (
          <FormularioNomina
            onClose={() => setMostrarFormulario(false)}
            onSuccess={() => {
              setMostrarFormulario(false);
              showToast('Nómina creada exitosamente');
              cargarNominas();
            }}
          />
        )}

        {/* Modal de detalles */}
        {nominaSeleccionada && (
          <ModalDetallesNomina
            nomina={nominaSeleccionada}
            onClose={() => setNominaSeleccionada(null)}
          />
        )}
      </div>
    </DashboardLayout>
  );
}
