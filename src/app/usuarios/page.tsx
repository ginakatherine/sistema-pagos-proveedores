// HU-001, HU-002: Página principal de gestión de usuarios
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
import { useState, useEffect, Suspense } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import DashboardLayout from '../../components/layout/DashboardLayout';
import UsuarioModal from './components/UsuarioModal';
import Toast from '../../components/ui/Toast';
import { useToast } from '../../hooks';
import { User } from '../../types';

function UsuariosContent() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [usuarios, setUsuarios] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const { isVisible, message, showToast, hideToast } = useToast();

  // Verificar permisos de administrador
  useEffect(() => {
    if (user && user.rol !== 0) {
      router.push('/dashboard');
    }
    if (user) {
      cargarUsuarios();
    }
  }, [user, router]);

  // Mostrar mensaje de éxito si viene de una operación
  useEffect(() => {
    const mensajeParam = searchParams.get('mensaje');
    if (mensajeParam) {
      showToast(mensajeParam);
    }
  }, [searchParams, showToast]);

  const cargarUsuarios = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('/api/auth/usuarios', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      
      if (data.success) {
        setUsuarios(data.data);
      } else {
        console.error('Error al cargar usuarios:', data.message);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditUser = (usuario: User) => {
    setEditingUser(usuario);
    setShowModal(true);
  };

  const handleCreateUser = () => {
    setEditingUser(null);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingUser(null);
  };

  const handleDeleteUser = async (id: string) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este usuario?')) {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`/api/auth/usuarios/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
          showToast('Usuario eliminado exitosamente');
          cargarUsuarios();
        } else {
          throw new Error('Error al eliminar');
        }
      } catch {
        alert('Error al eliminar el usuario');
      }
    }
  };

  const convertUserToUsuario = (user: User | null) => {
    if (!user) return null;
    return {
      _id: user._id || '',
      nombre: user.nombre,
      apellido: '', // El tipo User no tiene apellido, usar vacío
      email: user.email,
      rol: user.rol,
      activo: user.activo,
      createdAt: new Date().toISOString()
    };
  };

  const handleSubmitUser = async (formData: any) => {
    try {
      const token = localStorage.getItem('token');
      const isEdit = !!editingUser;
      const url = isEdit ? `/api/auth/usuarios/${editingUser?._id}` : '/api/auth/register';
      const method = isEdit ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      
      if (data.success) {
        showToast(isEdit ? 'Usuario actualizado correctamente' : 'Usuario creado correctamente');
        cargarUsuarios();
        handleCloseModal();
      } else {
        throw new Error(data.message || 'Error al procesar usuario');
      }
    } catch (error) {
      console.error('Error:', error);
      throw error;
    }
  };

  const getRolName = (rol: number) => {
    switch (rol) {
      case 0: return 'Administrador';
      case 1: return 'Usuario';
      case 2: return 'Supervisor';
      default: return 'Usuario';
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Usuarios</h1>
          <button
            onClick={handleCreateUser}
            className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 hover:from-indigo-800 hover:via-indigo-700 hover:to-indigo-800 text-white px-4 py-2 rounded-lg shadow-lg transition-all duration-200"
          >
            + Crear Usuario
          </button>
        </div>

        <Toast 
          message={message} 
          isVisible={isVisible} 
          onClose={hideToast} 
        />

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-200">
                  <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wide">
                    Usuario
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wide">
                    Email
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wide">
                    Rol
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wide">
                    Estado
                  </th>
                  <th className="px-6 py-3.5 text-center text-xs font-medium text-gray-600 uppercase tracking-wide">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {usuarios.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                      No hay usuarios registrados
                    </td>
                  </tr>
                ) : (
                  usuarios.map((usuario) => (
                    <tr key={usuario._id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">
                          {usuario.nombre}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-700">{usuario.email}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">
                          {getRolName(usuario.rol)}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-md ${
                          usuario.activo 
                            ? 'bg-gray-100 text-gray-700' 
                            : 'bg-gray-50 text-gray-400'
                        }`}>
                          {usuario.activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex justify-center space-x-2">
                          <button 
                            onClick={() => handleEditUser(usuario)}
                            className="inline-flex items-center justify-center w-8 h-8 bg-blue-50 hover:bg-blue-100 rounded transition-colors"
                            title="Editar"
                          >
                            <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.828-2.828z" />
                            </svg>
                          </button>
                          <button 
                            onClick={() => handleDeleteUser(usuario._id || '')}
                            className="inline-flex items-center justify-center w-8 h-8 bg-red-50 hover:bg-red-100 rounded transition-colors"
                            title="Eliminar"
                          >
                            <svg className="w-4 h-4 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9zM4 5a2 2 0 012-2h8a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 112 0v4a1 1 0 11-2 0V9zm4 0a1 1 0 112 0v4a1 1 0 11-2 0V9z" clipRule="evenodd" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {usuarios.length > 0 && (
          <div className="mt-4 text-sm text-gray-500">
            Mostrando {usuarios.length} usuario{usuarios.length !== 1 ? 's' : ''}
          </div>
        )}
      </div>

      {/* Modal de Usuario */}
      <UsuarioModal
        showModal={showModal}
        editingUser={convertUserToUsuario(editingUser)}
        onClose={handleCloseModal}
        onSubmit={handleSubmitUser}
      />
    </DashboardLayout>
  );
}

export default function UsuariosPage() {
  return (
    <Suspense fallback={
      <DashboardLayout>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </DashboardLayout>
    }>
      <UsuariosContent />
    </Suspense>
  );
}