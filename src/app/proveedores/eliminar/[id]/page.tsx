// Eliminar proveedor
'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import DashboardLayout from '../../../../components/layout/DashboardLayout';
import { Proveedor } from '../../../../types';

export default function EliminarProveedor() {
  const router = useRouter();
  const params = useParams();
  const [proveedor, setProveedor] = useState<Proveedor | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const cargarProveedor = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`/api/proveedores?id=${params.id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
          const data = await response.json();
          setProveedor(data);
        } else {
          setError('Proveedor no encontrado');
        }
      } catch {
        setError('Error al cargar proveedor');
      } finally {
        setLoading(false);
      }
    };

    if (params.id) cargarProveedor();
  }, [params.id]);

  const handleEliminar = async () => {
    if (!confirm('¿Estás seguro de que deseas eliminar este proveedor? Esta acción no se puede deshacer.')) {
      return;
    }

    try {
      setDeleting(true);
      const token = localStorage.getItem('token');
      const response = await fetch('/api/proveedores', {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: params.id })
      });

      if (response.ok) {
        router.push('/proveedores?mensaje=Proveedor eliminado exitosamente');
      } else {
        const data = await response.json();
        setError(data.message || 'Error al eliminar proveedor');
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
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !proveedor) {
    return (
      <DashboardLayout>
        <div className="max-w-2xl mx-auto p-6">
          <div className="mb-4">
            <Link href="/proveedores" className="text-blue-600 hover:underline">← Volver a Proveedores</Link>
          </div>
          <div className="bg-red-50 text-red-700 p-4 rounded border">
            {error || 'Proveedor no encontrado'}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto p-6">
        <div className="mb-4">
          <Link href="/proveedores" className="text-blue-600 hover:underline">← Volver a Proveedores</Link>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-center mb-6">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
              <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-gray-900 mb-2">Eliminar Proveedor</h1>
            <p className="text-gray-600">Esta acción no se puede deshacer</p>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <h3 className="font-medium text-gray-900 mb-3">Información del proveedor a eliminar:</h3>
            <dl className="space-y-2">
              <div className="flex justify-between">
                <dt className="text-sm text-gray-600">Nombre:</dt>
                <dd className="text-sm font-medium">{proveedor.nombre}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-gray-600">RUC:</dt>
                <dd className="text-sm font-medium">{proveedor.ruc}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-gray-600">Contacto:</dt>
                <dd className="text-sm font-medium">{proveedor.contacto}</dd>
              </div>
              {proveedor.email && (
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-600">Email:</dt>
                  <dd className="text-sm font-medium">{proveedor.email}</dd>
                </div>
              )}
            </dl>
          </div>

          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex">
              <svg className="h-5 w-5 text-red-400 mt-0.5 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <div>
                <h3 className="text-sm font-medium text-red-800">Advertencia</h3>
                <p className="text-sm text-red-700 mt-1">
                  Al eliminar este proveedor se perderán todos sus datos permanentemente. 
                  Asegúrate de que no tenga solicitudes de pago pendientes.
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <Link href="/proveedores" 
              className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50 text-center">
              Cancelar
            </Link>
            <button onClick={handleEliminar} disabled={deleting}
              className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50">
              {deleting ? 'Eliminando...' : 'Eliminar Proveedor'}
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}