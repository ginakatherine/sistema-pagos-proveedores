// HU-015: Hook para gestión de configuración del sistema
'use client';

import { useState, useCallback, useEffect } from 'react';

// HU-015: Interfaz para configuración del sistema
interface ConfiguracionSistema {
  _id?: string;
  
  // Gestión General
  nombreEmpresa: string;
  ruc: string;
  direccion: string;
  telefono: string;
  emailCorporativo: string;
  nombreSistema: string;
  monedaPrincipal: string;
  formatoFecha: string;
  zonaHoraria: string;
  
  // Gestión de Usuarios y Roles
  longitudMinima: number;
  requiereCaracteresEspeciales: boolean;
  expiracionDias: number;
  tiempoSesion: number;
  intentosLoginMax: number;
  dobleFactorObligatorio: boolean;
  
  // Parámetros Operativos
  limiteUsuario: number;
  limiteSupervisor: number;
  limiteAdministrador: number;
  montoMinimoAnticipo: number;
  montoMaximoAnticipo: number;
  porcentajeMaximoAnticipo: number;
  estadosPersonalizados: string[];
  
  // Personalización de Interfaz
  logoUrl: string;
  colorPrimario: string;
  pieReportes: string;
  mostrarLogo: boolean;
  
  // Gestión de Notificaciones
  emailActivo: boolean;
  smsActivo: boolean;
  pushActivo: boolean;
  alertaVencimiento: boolean;
  alertaNuevasSolicitudes: boolean;
  alertaAprobaciones: boolean;
  alertaErrores: boolean;
  emailAdmin: string;
  
  // Auditoría y Registro
  nivelAuditoria: string;
  retencionDias: number;
  registroAccesos: boolean;
  registroCambios: boolean;
  registroAprobaciones: boolean;
  exportarCSV: boolean;
  
  // Control de cambios
  usuarioModificacion?: string;
  fechaModificacion?: Date | string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export const useConfiguracion = () => {
  const [configuracion, setConfiguracion] = useState<ConfiguracionSistema | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // HU-015: Cargar configuración actual
  const cargarConfiguracion = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/configuracion', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const result = await response.json();
        setConfiguracion(result.data);
      } else if (response.status === 404) {
        // No hay configuración, establecer null
        setConfiguracion(null);
        setError('No hay configuración del sistema. Debe crearla.');
      } else {
        throw new Error('Error al cargar configuración');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  }, []);

  // HU-015: Guardar cambios en configuración
  const guardarConfiguracion = async (datos: Partial<ConfiguracionSistema>) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/configuracion', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(datos),
      });

      if (!response.ok) {
        throw new Error('Error al guardar configuración');
      }

      const result = await response.json();
      setConfiguracion(result.data);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Cargar configuración automáticamente
  useEffect(() => {
    cargarConfiguracion();
  }, [cargarConfiguracion]);

  return {
    configuracion,
    loading,
    error,
    cargarConfiguracion,
    guardarConfiguracion,
  };
};

export type { ConfiguracionSistema };