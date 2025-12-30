'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import DashboardLayout from '../../../../components/layout/DashboardLayout';
import { User } from '../../../../types';

export default function EliminarUsuario() {
  const router = useRouter();
  const params = useParams();
  const [usuario, setUsuario] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const cargarUsuario = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`/api/auth/usuarios/${params.id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
          const data = await response.json();
          setUsuario(data);
        } else {
          setError('Usuario no encontrado');
        }
      } catch {
        setError('Error de conexión');
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      cargarUsuario();
    }
  }, [params.id]);

  const handleEliminar = async () => {
    if (!usuario || deleting) return;

    setDeleting(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/auth/usuarios/${params.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });

      if (response.ok) {
        router.push('/usuarios?mensaje=Usuario eliminado exitosamente');
      } else {
        const data = await response.json();
        setError(data.message || 'Error al eliminar usuario');
      }
    } catch {
      setError('Error de conexión');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !usuario) {
    return (
      <DashboardLayout>
        <div className="max-w-2xl mx-auto p-6">
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
            <div className="ml-3">
              <h3 className="text-sm font-medium text-gray-900">Error</h3>
              <p className="text-sm text-gray-700 mt-1">{error || 'Usuario no encontrado'}</p>
            </div>
          </div>
          <Link href="/usuarios" className="text-gray-600 hover:text-gray-800 transition-colors">
            ← Volver a Usuarios
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto p-6">
        <div className="mb-6">
          <Link href="/usuarios" className="text-gray-600 hover:text-gray-800 transition-colors">
            ← Volver a Usuarios
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow-lg border border-gray-200">
          <div className="p-6">
            <div className="flex items-center mb-6">
              <div className="ml-4">
                <h1 className="text-2xl font-bold text-gray-900">Eliminar Usuario</h1>
                <p className="text-gray-600">Esta acción no se puede deshacer</p>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Información del Usuario</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600">Nombre</label>
                  <p className="text-gray-900">{usuario.nombre}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Email</label>
                  <p className="text-gray-900">{usuario.email}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Rol</label>
                  <p className="text-gray-900">
                    {usuario.rol === 0 ? 'Administrador' : usuario.rol === 1 ? 'Usuario' : 'Supervisor'}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Estado</label>
                  <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                    {usuario.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Fecha de registro</label>
                  <p className="text-gray-900">{new Date(usuario.fechaCreacion).toLocaleDateString('es-EC')}</p>
                </div>
              </div>
            </div>

            {error && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
                <p className="text-gray-700">{error}</p>
              </div>
            )}

            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
              <div className="ml-3">
                <h3 className="text-sm font-medium text-gray-800">Advertencia</h3>
                <p className="text-sm text-gray-700 mt-1">
                  ¿Estás seguro de que quieres eliminar este usuario? Esta acción eliminará permanentemente 
                  toda la información del usuario y no se puede deshacer.
                </p>
              </div>
            </div>

            <div className="flex justify-end space-x-3">
              <Link
                href="/usuarios"
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 bg-white hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </Link>
              <button
                onClick={handleEliminar}
                disabled={deleting}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {deleting ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Eliminando...
                  </div>
                ) : (
                  'Eliminar Usuario'
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}