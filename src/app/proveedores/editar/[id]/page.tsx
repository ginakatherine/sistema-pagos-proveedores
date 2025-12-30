// Editar proveedor
'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import DashboardLayout from '../../../../components/layout/DashboardLayout';

export default function EditarProveedor() {
  const router = useRouter();
  const params = useParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    nombre: '', ruc: '', contacto: '', email: '', telefono: '', direccion: ''
  });

  useEffect(() => {
    const cargarProveedor = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`/api/proveedores?id=${params.id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
          const data = await response.json();
          setFormData({
            nombre: data.nombre || '',
            ruc: data.ruc || '',
            contacto: data.contacto || '',
            email: data.email || '',
            telefono: data.telefono || '',
            direccion: data.direccion || ''
          });
        } else {
          setError('Proveedor no encontrado');
        }
      } catch {
        setError('Error al cargar proveedor');
      }
    };

    if (params.id) cargarProveedor();
  }, [params.id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nombre || !formData.ruc || !formData.contacto) {
      setError('Nombre, RUC y contacto son obligatorios');
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('/api/proveedores', {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: params.id, ...formData })
      });

      if (response.ok) {
        router.push('/proveedores?mensaje=Proveedor actualizado exitosamente');
      } else {
        const data = await response.json();
        setError(data.message || 'Error al actualizar proveedor');
      }
    } catch {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto p-6">
        <div className="mb-4">
          <Link href="/proveedores" className="text-blue-600 hover:underline">← Volver a Proveedores</Link>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h1 className="text-xl font-bold mb-4">Editar Proveedor</h1>
          
          {error && <div className="bg-red-50 text-red-700 p-3 rounded border mb-4">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Nombre *</label>
              <input type="text" name="nombre" value={formData.nombre} onChange={handleChange} required 
                className="w-full px-3 py-2 border rounded focus:outline-none focus:border-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">RUC *</label>
              <input type="text" name="ruc" value={formData.ruc} onChange={handleChange} required 
                className="w-full px-3 py-2 border rounded focus:outline-none focus:border-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Contacto *</label>
              <input type="text" name="contacto" value={formData.contacto} onChange={handleChange} required 
                className="w-full px-3 py-2 border rounded focus:outline-none focus:border-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input type="email" name="email" value={formData.email} onChange={handleChange} 
                className="w-full px-3 py-2 border rounded focus:outline-none focus:border-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Teléfono</label>
              <input type="tel" name="telefono" value={formData.telefono} onChange={handleChange} 
                className="w-full px-3 py-2 border rounded focus:outline-none focus:border-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Dirección</label>
              <textarea name="direccion" value={formData.direccion} onChange={handleChange} rows={3} 
                className="w-full px-3 py-2 border rounded focus:outline-none focus:border-blue-500" />
            </div>
            <div className="flex gap-3 pt-4">
              <Link href="/proveedores" className="px-4 py-2 border rounded hover:bg-gray-50">Cancelar</Link>
              <button type="submit" disabled={loading} 
                className="px-4 py-2 bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 hover:from-indigo-800 hover:via-indigo-700 hover:to-indigo-800 text-white rounded shadow-lg transition-all duration-200 disabled:opacity-50">
                {loading ? 'Guardando...' : 'Guardar Cambios'}
              </button>
            </div>
          </form>

          <div className="mt-6 p-4 bg-yellow-50 rounded">
            <p className="text-sm text-yellow-700">Importante: Los cambios solo se guardarán al presionar &quot;Guardar Cambios&quot;.</p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}