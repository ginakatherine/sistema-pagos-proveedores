// HU-013: Consulta de historial de nóminas con filtros y exportación
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import Toast from '../../../components/ui/Toast';
import { useToast } from '../../../hooks';
import TablaNominas from '../components/TablaNominas';
import ModalDetallesNomina from '../components/ModalDetallesNomina';
import { tienePermiso } from '../../../utils/permisos';

interface NominaType {
  _id: string;
  empleado: {_id: string; nombres: string; apellidos: string; cedula: string; cargo: string; departamento: string};
  periodo: {mes: number; anio: number};
  sueldoBase: number;
  calculos: {totalIngresos: number; totalDescuentos: number; sueldoNeto: number};
  createdAt: string;
  [key: string]: unknown;
}

export default function HistorialNominaPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { isVisible, message, showToast, hideToast } = useToast();
  
  const [nominas, setNominas] = useState<NominaType[]>([]);
  const [empleados, setEmpleados] = useState<{_id: string; nombres: string; apellidos: string}[]>([]);
  const [loading, setLoading] = useState(true);
  const [nominaSeleccionada, setNominaSeleccionada] = useState<NominaType | null>(null);
  const [filtros, setFiltros] = useState({
    anio: new Date().getFullYear().toString(),
    mes: '', empleadoId: ''
  });

  const cargarEmpleados = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      
      const response = await fetch('/api/empleados', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setEmpleados(data.data || []);
      }
    } catch (error) { 
      console.error('Error:', error);
    }
  };

  const cargarNominas = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) return;

      const params = new URLSearchParams();
      if (filtros.mes) params.append('mes', filtros.mes);
      if (filtros.anio) params.append('anio', filtros.anio);
      if (filtros.empleadoId) params.append('empleadoId', filtros.empleadoId);

      const response = await fetch(`/api/nomina?${params.toString()}`, {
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

  const handleVerDetalles = (nomina: NominaType) => {
    setNominaSeleccionada(nomina);
  };

  const exportarCSV = async () => {
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      if (filtros.mes) params.append('mes', filtros.mes);
      if (filtros.anio) params.append('anio', filtros.anio);
      if (filtros.empleadoId) params.append('empleadoId', filtros.empleadoId);
      params.append('export', 'true');

      const response = await fetch(`/api/nomina?${params.toString()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `nominas_${filtros.anio || 'todos'}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
        showToast('CSV descargado');
      }
    } catch { 
      showToast('Error al exportar'); 
    }
  };

  useEffect(() => {
    if (user) {
      cargarEmpleados();
      cargarNominas();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, filtros]);

  if (!user) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-64">
          <div className="text-lg text-gray-900">Cargando...</div>
        </div>
      </DashboardLayout>
    );
  }

  const MESES = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  return (
    <DashboardLayout>
      <div className="p-6">
        <Toast message={message} isVisible={isVisible} onClose={hideToast} />

        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Historial de Nóminas</h1>
            <p className="text-gray-600 mt-2">
              Consulta el historial completo de nóminas procesadas
            </p>
          </div>
          <div className="flex gap-3">
            {user && tienePermiso(user.rol, 'nomina', 'crear') && (
              <button
                onClick={exportarCSV}
                className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 hover:from-indigo-800 hover:via-indigo-700 hover:to-indigo-800 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-lg transition-all duration-200"
              >
                Exportar CSV
              </button>
            )}
            <button
              onClick={() => router.push('/nomina')}
              className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 hover:from-indigo-800 hover:via-indigo-700 hover:to-indigo-800 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-lg transition-all duration-200"
            >
              Volver
            </button>
          </div>
        </div>

        {/* Filtros */}
        <div className="bg-white rounded-lg shadow p-6 mb-6 border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Filtros de Búsqueda</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Año</label>
              <select
                value={filtros.anio}
                onChange={(e) => setFiltros({ ...filtros, anio: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Todos los años</option>
                {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map(year => (
                  <option key={year} value={year.toString()}>{year}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Mes</label>
              <select
                value={filtros.mes}
                onChange={(e) => setFiltros({ ...filtros, mes: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Todos los meses</option>
                {MESES.map((mes, index) => (
                  <option key={index + 1} value={index + 1}>{mes}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Empleado</label>
              <select
                value={filtros.empleadoId}
                onChange={(e) => setFiltros({ ...filtros, empleadoId: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Todos los empleados</option>
                {empleados.map((emp) => (
                  <option key={emp._id} value={emp._id}>
                    {emp.nombres} {emp.apellidos}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-1 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-black mb-2">Total de Nóminas</h3>
            <p className="text-3xl font-bold text-black">{nominas.length}</p>
          </div>
        </div>

        {/* Tabla de nóminas */}
        <TablaNominas
          nominas={nominas as never[]}
          loading={loading}
          onVerDetalles={handleVerDetalles as never}
        />

        {/* Modal de detalles */}
        {nominaSeleccionada && (
          <ModalDetallesNomina
            nomina={nominaSeleccionada as never}
            onClose={() => setNominaSeleccionada(null)}
          />
        )}
      </div>
    </DashboardLayout>
  );
}
