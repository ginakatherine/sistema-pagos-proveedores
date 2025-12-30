// HU-004, HU-005: Hook para gestión de proveedores (registro y modificación)
'use client';

import { useState, useEffect } from 'react';
import { Proveedor } from '../types';

export const useProveedores = () => {
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProveedores = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/proveedores', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) {
        throw new Error('Error al cargar proveedores');
      }
      const result = await response.json();
      // La API devuelve { success: true, data: [...] }
      const data = result.success ? result.data : [];
      setProveedores(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  const crearProveedor = async (proveedor: Omit<Proveedor, '_id'>) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/proveedores', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(proveedor),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al crear proveedor');
      }
      const result = await response.json();
      const nuevoProveedor = result.data || result;
      setProveedores(prev => [...prev, nuevoProveedor]);
      return nuevoProveedor;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const actualizarProveedor = async (id: string, proveedor: Partial<Proveedor>) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/proveedores`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ id, ...proveedor }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al actualizar proveedor');
      }
      const result = await response.json();
      const proveedorActualizado = result.data || result;
      setProveedores(prev => 
        prev.map(p => p._id === id ? proveedorActualizado : p)
      );
      return proveedorActualizado;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProveedores();
  }, []);

  return {
    proveedores,
    loading,
    error,
    fetchProveedores,
    crearProveedor,
    actualizarProveedor,
  };
};
