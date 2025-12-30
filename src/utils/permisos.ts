// HU-001, HU-002, HU-003: Configuración de permisos por rol
import { UserRole } from '../types';

export interface PermisosPagina {
  ver: boolean;
  crear: boolean;
  editar: boolean;
  eliminar: boolean;
}

// Definición de permisos por rol y módulo
export const PERMISOS_SISTEMA = {
  dashboard: {
    [UserRole.ADMIN]: { ver: true, crear: true, editar: true, eliminar: true },
    [UserRole.SUPERVISOR]: { ver: true, crear: false, editar: false, eliminar: false },
    [UserRole.USUARIO]: { ver: true, crear: false, editar: false, eliminar: false }
  },
  proveedores: {
    [UserRole.ADMIN]: { ver: true, crear: true, editar: true, eliminar: true },
    [UserRole.SUPERVISOR]: { ver: true, crear: false, editar: false, eliminar: false },
    [UserRole.USUARIO]: { ver: true, crear: false, editar: false, eliminar: false }
  },
  empleados: {
    [UserRole.ADMIN]: { ver: true, crear: true, editar: true, eliminar: true },
    [UserRole.SUPERVISOR]: { ver: true, crear: false, editar: false, eliminar: false },
    [UserRole.USUARIO]: { ver: false, crear: false, editar: false, eliminar: false }
  },
  nomina: {
    [UserRole.ADMIN]: { ver: true, crear: true, editar: true, eliminar: true },
    [UserRole.SUPERVISOR]: { ver: true, crear: false, editar: false, eliminar: false },
    [UserRole.USUARIO]: { ver: false, crear: false, editar: false, eliminar: false }
  },
  solicitudes: {
    [UserRole.ADMIN]: { ver: true, crear: true, editar: true, eliminar: true },
    [UserRole.SUPERVISOR]: { ver: true, crear: true, editar: false, eliminar: false },
    [UserRole.USUARIO]: { ver: true, crear: true, editar: false, eliminar: false }
  },
  usuarios: {
    [UserRole.ADMIN]: { ver: true, crear: true, editar: true, eliminar: true },
    [UserRole.SUPERVISOR]: { ver: false, crear: false, editar: false, eliminar: false },
    [UserRole.USUARIO]: { ver: false, crear: false, editar: false, eliminar: false }
  },
  auditoria: {
    [UserRole.ADMIN]: { ver: true, crear: false, editar: false, eliminar: false },
    [UserRole.SUPERVISOR]: { ver: true, crear: false, editar: false, eliminar: false },
    [UserRole.USUARIO]: { ver: false, crear: false, editar: false, eliminar: false }
  },
  configuracion: {
    [UserRole.ADMIN]: { ver: true, crear: true, editar: true, eliminar: true },
    [UserRole.SUPERVISOR]: { ver: false, crear: false, editar: false, eliminar: false },
    [UserRole.USUARIO]: { ver: false, crear: false, editar: false, eliminar: false }
  }
};

// Función para verificar si un usuario tiene acceso a una página
export const tieneAccesoAPagina = (rol: UserRole, pagina: keyof typeof PERMISOS_SISTEMA): boolean => {
  // Convertir rol a número si viene como string
  const rolNumerico = typeof rol === 'string' ? parseInt(rol) : rol;
  const rolEnum = rolNumerico as UserRole;
  return PERMISOS_SISTEMA[pagina]?.[rolEnum]?.ver || false;
};

// Función para verificar permisos específicos
export const tienePermiso = (
  rol: UserRole, 
  pagina: keyof typeof PERMISOS_SISTEMA, 
  accion: keyof PermisosPagina
): boolean => {
  return PERMISOS_SISTEMA[pagina]?.[rol]?.[accion] || false;
};

// Función para obtener todos los permisos de un rol en una página
export const getPermisosPagina = (rol: UserRole, pagina: keyof typeof PERMISOS_SISTEMA): PermisosPagina => {
  return PERMISOS_SISTEMA[pagina]?.[rol] || { ver: false, crear: false, editar: false, eliminar: false };
};