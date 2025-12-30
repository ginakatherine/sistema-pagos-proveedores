'use client';

import { useState, useEffect, useCallback } from 'react';
import { Empleado } from '../types';

// Re-export Empleado type for convenience
export type { Empleado } from '../types';

export const useEmpleados = () => {
  const [empleados, setEmpleados] = useState<Empleado[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchEmpleados = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Obtener el token del localStorage
      const token = localStorage.getItem('token');
      
      if (!token) {
        throw new Error('No hay sesión activa');
      }
      
      const response = await fetch('/api/empleados', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          // Token inválido o expirado
          localStorage.removeItem('token');
          throw new Error('Sesión expirada');
        }
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al cargar empleados');
      }
      
      const data = await response.json();
      
      // La API devuelve {success: true, data: empleados[]}
      if (data.success && Array.isArray(data.data)) {
        setEmpleados(data.data);
      } else {
        // Fallback para compatibilidad si viene directamente como array
        setEmpleados(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
      setEmpleados([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const crearEmpleado = async (empleado: Omit<Empleado, '_id'>) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      
      if (!token) {
        throw new Error('No hay sesión activa');
      }
      
      const response = await fetch('/api/empleados', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(empleado),
      });
      if (!response.ok) {
        throw new Error('Error al crear empleado');
      }
      const responseData = await response.json();
      const nuevoEmpleado = responseData.data || responseData;
      setEmpleados(prev => [...prev, nuevoEmpleado]);
      return nuevoEmpleado;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const actualizarEmpleado = async (id: string, empleado: Partial<Empleado>) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      
      if (!token) {
        throw new Error('No hay sesión activa');
      }
      
      const response = await fetch(`/api/empleados/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(empleado),
      });
      if (!response.ok) {
        throw new Error('Error al actualizar empleado');
      }
      const responseData = await response.json();
      const empleadoActualizado = responseData.data || responseData;
      setEmpleados(prev => 
        prev.map(e => e._id === id ? empleadoActualizado : e)
      );
      return empleadoActualizado;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getEmpleadosActivos = () => {
    return empleados.filter(e => e.estado === 'Activo');
  };

  const getEmpleadosPorDepartamento = (departamento: string) => {
    return empleados.filter(e => e.departamento === departamento);
  };

  useEffect(() => {
    // Solo hacer la llamada si hay un token en localStorage
    const token = localStorage.getItem('token');
    if (token) {
      fetchEmpleados();
    }
  }, [fetchEmpleados]);

  return {
    empleados,
    loading,
    error,
    fetchEmpleados,
    crearEmpleado,
    actualizarEmpleado,
    getEmpleadosActivos,
    getEmpleadosPorDepartamento,
  };
};
