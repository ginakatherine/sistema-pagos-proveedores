import { useState, useEffect } from 'react';

export interface NominaItem {
  _id?: string;
  empleado: string;
  periodo: string; // YYYY-MM formato
  salarioBase: number;
  horasExtras?: number;
  bonificaciones?: number;
  deducciones?: number;
  salarioNeto: number;
  fechaGeneracion: Date;
}

export const useNomina = () => {
  const [nominas, setNominas] = useState<NominaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchNominas = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      
      if (!token) {
        throw new Error('No hay sesión activa');
      }
      
      const response = await fetch('/api/nomina', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem('token');
          throw new Error('Sesión expirada');
        }
        throw new Error('Error al cargar nóminas');
      }
      const data = await response.json();
      setNominas(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
      setNominas([]);
    } finally {
      setLoading(false);
    }
  };

  const generarNomina = async (nomina: Omit<NominaItem, '_id'>) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      
      if (!token) {
        throw new Error('No hay sesión activa');
      }
      
      const response = await fetch('/api/nomina', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(nomina),
      });
      if (!response.ok) {
        throw new Error('Error al generar nómina');
      }
      const nuevaNomina = await response.json();
      setNominas(prev => [...prev, nuevaNomina]);
      return nuevaNomina;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getNominasPorPeriodo = (periodo: string) => {
    return nominas.filter(n => n.periodo === periodo);
  };

  const getNominasPorEmpleado = (empleadoId: string) => {
    return nominas.filter(n => n.empleado === empleadoId);
  };

  const getTotalNominaPorPeriodo = (periodo: string) => {
    return nominas
      .filter(n => n.periodo === periodo)
      .reduce((total, nomina) => total + nomina.salarioNeto, 0);
  };

  useEffect(() => {
    // Solo hacer la llamada si hay un token en localStorage
    const token = localStorage.getItem('token');
    if (token) {
      fetchNominas();
    }
  }, []);

  return {
    nominas,
    loading,
    error,
    fetchNominas,
    generarNomina,
    getNominasPorPeriodo,
    getNominasPorEmpleado,
    getTotalNominaPorPeriodo,
  };
};
