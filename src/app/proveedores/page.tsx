// HU-004, HU-005: Página principal de gestión de proveedores
'use client';

import { useState, useEffect, Suspense } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useProveedores } from '../../hooks/useProveedores';
import { useToast } from '../../hooks';
import { ProveedoresTable } from './components/ProveedoresTable';
import { ProveedoresStats } from './components/ProveedoresStats';
import { ProveedorModal } from './components/ProveedorModal';
import Toast from '../../components/ui/Toast';
import { Proveedor } from '../../types';
import { tieneAccesoAPagina, tienePermiso } from '../../utils/permisos';

function ProveedoresContent() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { 
    proveedores, 
    loading, 
    error, 
    crearProveedor, 
    actualizarProveedor,
    fetchProveedores 
  } = useProveedores();

  const { isVisible, message, showToast, hideToast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProveedor, setSelectedProveedor] = useState<Proveedor | null>(null);
  const [modalLoading, setModalLoading] = useState(false);

  // Verificar permisos de usuario
  useEffect(() => {
    if (user && user.rol !== undefined && !tieneAccesoAPagina(user.rol, 'proveedores')) {
      router.push('/dashboard');
      return;
    }
  }, [user, router]);

  // Manejar mensajes de URL
  useEffect(() => {
    const mensajeParam = searchParams.get('mensaje');
    if (mensajeParam) {
      showToast(mensajeParam);
    }
  }, [searchParams, showToast]);

  const handleCrearProveedor = () => {
    setSelectedProveedor(null);
    setIsModalOpen(true);
  };

  const handleEditarProveedor = (proveedor: Proveedor) => {
    setSelectedProveedor(proveedor);
    setIsModalOpen(true);
  };

  const handleEliminarProveedor = async (id: string) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este proveedor?')) {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`/api/proveedores/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
          showToast('Proveedor eliminado exitosamente');
          fetchProveedores();
        } else {
          throw new Error('Error al eliminar');
        }
      } catch (error) {
        console.error('Error al eliminar proveedor:', error);
        alert('Error al eliminar el proveedor');
      }
    }
  };

  const handleSaveProveedor = async (proveedorData: Omit<Proveedor, '_id' | 'fechaCreacion' | 'fechaActualizacion'>) => {
    setModalLoading(true);
    try {
      if (selectedProveedor && selectedProveedor._id) {
        await actualizarProveedor(selectedProveedor._id, proveedorData as Partial<Proveedor>);
        showToast('Proveedor actualizado exitosamente');
      } else {
        await crearProveedor(proveedorData as Omit<Proveedor, '_id'>);
        showToast('Proveedor creado exitosamente');
      }
      
      setIsModalOpen(false);
      setSelectedProveedor(null);
    } catch (error) {
      console.error('Error al guardar proveedor:', error);
      alert('Error al guardar el proveedor');
    } finally {
      setModalLoading(false);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedProveedor(null);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="p-6">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Cargando proveedores...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="p-6">
          <div className="text-center text-red-600">
            <p>Error al cargar los proveedores: {error}</p>
            <button 
              onClick={fetchProveedores}
              className="mt-4 px-4 py-2 bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 hover:from-indigo-800 hover:via-indigo-700 hover:to-indigo-800 text-white rounded-lg shadow-lg transition-all duration-200"
            >
              Reintentar
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-gray-900">Gestión de Proveedores</h1>
            {user && tienePermiso(user.rol, 'proveedores', 'crear') && (
              <button
                onClick={handleCrearProveedor}
                className="px-4 py-2 bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 hover:from-indigo-800 hover:via-indigo-700 hover:to-indigo-800 text-white rounded-lg shadow-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              >
                Nuevo Proveedor
              </button>
            )}
          </div>
          
          <Toast 
            message={message} 
            isVisible={isVisible} 
            onClose={hideToast} 
          />
        </div>

        {/* Estadísticas */}
        <ProveedoresStats 
          proveedores={proveedores as Proveedor[]} 
          loading={false}
        />

        {/* Tabla de Proveedores */}
        <div className="bg-white shadow-sm rounded-lg">
          <ProveedoresTable
            proveedores={proveedores as Proveedor[]}
            loading={false}
            onEdit={handleEditarProveedor}
            onDelete={handleEliminarProveedor}
          />
        </div>

        {/* Modal */}
        <ProveedorModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onSave={handleSaveProveedor}
          proveedor={selectedProveedor}
          loading={modalLoading}
        />
      </div>
    </DashboardLayout>
  );
}

export default function Proveedores() {
  return (
    <Suspense fallback={
      <DashboardLayout>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </DashboardLayout>
    }>
      <ProveedoresContent />
    </Suspense>
  );
}