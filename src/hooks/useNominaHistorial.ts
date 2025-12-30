/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useCallback } from 'react';

interface Nomina {
  _id: string;
  empleado: {
    _id: string;
    nombres: string;
    apellidos: string;
    cedula: string;
    cargo: string;
    departamento: string;
  };
  periodo: { mes: number; anio: number };
  sueldoBase: number;
  calculos: {
    totalIngresos: number;
    totalDescuentos: number;
    sueldoNeto: number;
  };
  observaciones?: string;
  createdAt: string;
}

interface Filtros {
  anio: string;
  mes: string;
  empleadoId: string;
}

export const useNominaHistorial = (showToast: (message: string) => void) => {
  const [nominas, setNominas] = useState<Nomina[]>([]);
  const [empleados, setEmpleados] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const cargarEmpleados = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/empleados', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setEmpleados(data.data.map((emp: any) => ({
          _id: emp._id,
          nombres: emp.nombres || emp.nombre?.split(' ')[0] || '',
          apellidos: emp.apellidos || emp.nombre?.split(' ').slice(1).join(' ') || '',
          cedula: emp.cedula,
          cargo: emp.cargo,
          departamento: emp.departamento,
          sueldoBase: emp.sueldoBase || emp.salario
        })));
      }
    } catch (error) {
      console.error('Error al cargar empleados:', error);
    }
  }, []);

  const cargarNominas = useCallback(async (filtros: Filtros) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      
      Object.entries(filtros).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });

      const response = await fetch(`/api/nomina?${params.toString()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (data.success) {
        setNominas(data.data);
      }
    } catch (error) {
      console.error('Error al cargar nóminas:', error);
      showToast('Error al cargar las nóminas');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const exportarCSV = useCallback(async (filtros: Filtros) => {
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      
      Object.entries(filtros).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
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
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        showToast('Archivo CSV descargado exitosamente');
      }
    } catch {
      showToast('Error al exportar el archivo');
    }
  }, [showToast]);

  return {
    nominas,
    empleados,
    loading,
    cargarEmpleados,
    cargarNominas,
    exportarCSV
  };
};