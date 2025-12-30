// HU-012: Gestión completa de empleados para nómina
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useEmpleados, useToast } from '../../hooks';
import { EmpleadosTable } from './components/EmpleadosTable';
import { EmpleadoModal, EmpleadoFormData } from './components/EmpleadoModal';
import Toast from '../../components/ui/Toast';
import type { Empleado } from '../../types';
import { tieneAccesoAPagina, tienePermiso } from '../../utils/permisos';

export default function EmpleadosPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { empleados, loading, error, fetchEmpleados, crearEmpleado, actualizarEmpleado } = useEmpleados();
  const { isVisible, message, showToast, hideToast } = useToast();
  
  const [showModal, setShowModal] = useState(false);
  const [editingEmpleado, setEditingEmpleado] = useState<Empleado | null>(null);

  // HU-012: Verificar permisos para acceso a empleados
  useEffect(() => {
    if (user && user.rol !== undefined && !tieneAccesoAPagina(user.rol, 'empleados')) {
      router.push('/dashboard');
      return;
    }
    
    if (user && user.rol !== undefined) {
      fetchEmpleados();
    }
  }, [user, router, fetchEmpleados]);

  const handleSubmit = async (formData: EmpleadoFormData, isEdit: boolean) => {
    try {
      if (isEdit && editingEmpleado && editingEmpleado._id) {
        await actualizarEmpleado(editingEmpleado._id, {
          ...formData,
          sueldoBase: parseFloat(formData.sueldoBase),
          salario: parseFloat(formData.sueldoBase),
          activo: true
        });
        showToast('Empleado actualizado exitosamente');
      } else {
        await crearEmpleado({
          ...formData,
          sueldoBase: parseFloat(formData.sueldoBase),
          salario: parseFloat(formData.sueldoBase),
          activo: true
        });
        showToast('Empleado creado exitosamente');
      }
      
      // Refrescar la lista
      await fetchEmpleados();
      setShowModal(false);
      setEditingEmpleado(null);
    } catch (error) {
      console.error('Error al guardar empleado:', error);
      throw error; // Re-lanzar para que el modal maneje el error
    }
  };

  const handleEdit = (empleado: Empleado) => {
    setEditingEmpleado(empleado);
    setShowModal(true);
  };

  const handleGenerarNomina = (empleado: Empleado) => {
    router.push(`/nomina?empleado=${empleado._id}`);
  };

  const handleNewEmpleado = () => {
    setEditingEmpleado(null);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingEmpleado(null);
  };

  if (!user || (user.rol !== undefined && !tieneAccesoAPagina(user.rol, 'empleados'))) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-64">
          <div className="text-lg text-gray-900">No tienes permisos para acceder a esta página</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Gestión de Empleados</h1>
            <p className="text-gray-600 mt-1">Administra la información de los empleados para nómina</p>
          </div>
          {user?.rol !== undefined && tienePermiso(user.rol, 'empleados', 'crear') && (
            <button
              onClick={handleNewEmpleado}
              className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 hover:from-indigo-800 hover:via-indigo-700 hover:to-indigo-800 text-white px-4 py-2 rounded-lg flex items-center space-x-2 shadow-lg transition-all duration-200"
            >
              
              <span>Nuevo Empleado</span>
            </button>
          )}
        </div>

        {/* Toast para mensajes */}
        <Toast 
          message={message} 
          isVisible={isVisible} 
          onClose={hideToast} 
        />

        {/* Mensaje de error */}
        {error && (
          <div className="mt-4 bg-gray-50 text-gray-900 p-3 rounded border border-gray-200">
            Error: {error}
          </div>
        )}

        {/* Tabla de empleados */}
        <EmpleadosTable 
          empleados={empleados}
          loading={loading}
          onEdit={handleEdit}
          onGenerarNomina={handleGenerarNomina}
        />

        {/* Modal para crear/editar empleado */}
        <EmpleadoModal
          isOpen={showModal}
          empleado={editingEmpleado}
          onClose={handleCloseModal}
          onSubmit={handleSubmit}
        />
      </div>
    </DashboardLayout>
  );
}