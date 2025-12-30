// Tipos de usuarios y roles
export interface User {
  _id?: string;
  nombre: string;
  email: string;
  rol: UserRole;
  activo: boolean;
  fechaCreacion: Date;
  ultimoAcceso?: Date;
}

export enum UserRole {
  ADMIN = 0,
  USUARIO = 1, 
  SUPERVISOR = 2
}

// HU-009: Gestión de documentos adicionales para expedientes
export enum TipoDocumento {
  CONTRATO = 'contrato',
  CERTIFICADO = 'certificado', 
  DOCUMENTO_LEGAL = 'documento_legal',
  IDENTIFICACION = 'identificacion',
  COMPROBANTE_BANCARIO = 'comprobante_bancario',
  REGISTRO_MERCANTIL = 'registro_mercantil',
  ESTADOS_FINANCIEROS = 'estados_financieros'
}

export interface DocumentoProveedor {
  _id?: string;
  proveedor: string;
  tipo: TipoDocumento;
  nombreArchivo: string;
  urlArchivo: string;
  fechaSubida: Date;
  subidoPor: string; // ID del supervisor
  requerido: boolean;
  estado: 'pendiente' | 'aprobado' | 'rechazado';
  observaciones?: string;
}

// Tipos de proveedores
export interface Proveedor {
  _id?: string;
  nombre: string;
  rfc: string;
  email: string;
  telefono?: string;
  direccion?: {
    calle: string;
    ciudad: string;
    estado: string;
    codigoPostal: string;
    pais: string;
  };
  cuentaBancaria?: {
    numeroCuenta: string;
    banco: string;
  };
  contactoPrincipal?: {
    nombre: string;
    puesto: string;
    email: string;
    telefono: string;
  };
  // Propiedades legacy para compatibilidad
  ruc?: string;
  contacto?: string;
  activo: boolean;
  // HU-009: Documentos adicionales para expedientes
  documentos?: DocumentoProveedor[];
  fechaCreacion: Date;
  fechaActualizacion: Date;
}

// Tipos de solicitudes de pago
export interface SolicitudPago {
  _id?: string;
  numeroSolicitud?: string;
  proveedor: Proveedor | string;
  monto: number;
  descripcion: string;
  fechaSolicitud: Date;
  fechaVencimiento?: Date;
  estado: EstadoSolicitud;
  solicitante: User | string;
  revisor?: User;
  facturas: Factura[];
  comentarios?: string;
  fechaAprobacion?: Date;
  fechaRechazo?: Date;
  motivoRechazo?: string;
}

export enum EstadoSolicitud {
  PENDIENTE = 'pendiente',
  APROBADO = 'aprobado', 
  RECHAZADO = 'rechazado',
  PAGADO = 'pagado',
  REVISADO = 'revisado',
  REQUIERE_CORRECCION = 'requiere_correccion'
}

// Tipos de facturas
export interface Factura {
  _id?: string;
  numeroFactura: string;
  urlArchivo: string;
  nombreArchivo: string;
  fechaSubida: Date;
  usuario: string;
}

// Tipos de nómina
export interface Empleado {
  _id?: string;
  cedula: string;
  nombres: string;
  apellidos: string;
  email: string;
  telefono?: string;
  fechaIngreso: Date | string;
  cargo: string;
  departamento: string;
  sueldoBase: number;
  tipoContrato: string;
  activo: boolean;
  // Legacy properties for compatibility
  nombre?: string;
  salario?: number;
  estado?: 'Activo' | 'Inactivo';
  createdAt?: Date | string;
}

export interface RegistroNomina {
  _id?: string;
  empleado: Empleado;
  periodo: string;
  salarioBase: number;
  horasExtras: number;
  bonificaciones: number;
  descuentos: number;
  salarioNeto: number;
  fechaGeneracion: Date;
}

// Tipos de auditoría
export interface LogAuditoria {
  _id?: string;
  usuario: string;
  accion: string;
  entidad: string;
  entidadId: string;
  datosAnteriores?: Record<string, unknown>;
  datosNuevos?: Record<string, unknown>;
  timestamp: Date;
  ip?: string;
  userAgent?: string;
  // Propiedades adicionales para compatibilidad con componentes
  fecha?: string;
  nivel?: string;
  detalles?: string;
}

// Filtros para auditoría
export interface FiltrosAuditoria {
  usuario?: string;
  accion?: string;
  entidad?: string;
  fechaDesde?: string;
  fechaHasta?: string;
  nivel?: string;
  ip?: string;
  page?: number;
  limit?: number;
}
export interface MetricasDashboard {
  solicitudesPendientes: number;
  solicitudesAprobadas: number;
  solicitudesRechazadas: number;
  montoTotalMes: number;
  solicitudesUltimasSemana: number;
  proveedoresActivos: number;
}

// Tipos de formularios
export interface FormularioSolicitud {
  proveedor: string;
  monto: number;
  descripcion: string;
  fechaVencimiento?: string;
  facturas: File[];
}

export interface FormularioProveedor {
  nombre: string;
  rfc: string;
  email: string;
  telefono?: string;
  direccion: {
    calle: string;
    ciudad: string;
    estado: string;
    codigoPostal: string;
    pais: string;
  };
  cuentaBancaria: {
    numeroCuenta: string;
    banco: string;
  };
  contactoPrincipal: {
    nombre: string;
    puesto: string;
    email: string;
    telefono: string;
  };
  // Campos legacy para compatibilidad
  ruc?: string;
  contacto?: string;
  activo: boolean;
}

export interface FormularioUsuario {
  nombre: string;
  email: string;
  password?: string;
  rol: UserRole;
}

// Tipos de API Response
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message: string;
  error?: string;
}

// Tipos de filtros
export interface FiltrosSolicitudes {
  estado?: EstadoSolicitud;
  proveedor?: string;
  fechaDesde?: string;
  fechaHasta?: string;
  montoMin?: number;
  montoMax?: number;
}

export interface FiltrosProveedores {
  nombre?: string;
  ruc?: string;
  activo?: boolean;
}

export interface FiltrosAuditoria {
  usuario?: string;
  accion?: string;
  entidad?: string;
  fechaDesde?: string;
  fechaHasta?: string;
  page?: number;
  limit?: number;
}

export interface ConfiguracionSistema {
  _id: string;
  clave: string;
  valor: string | number | boolean | object | unknown[];
  descripcion: string;
  tipo: 'string' | 'number' | 'boolean' | 'object' | 'array';
  categoria: 'aprobacion' | 'flujo' | 'notificaciones' | 'respaldos' | 'general';
  usuarioModificacion: string;
  fechaModificacion: Date;
  createdAt: Date;
  updatedAt: Date;
}

// HU-011: Tipos de Notificaciones
export interface Notificacion {
  _id?: string;
  usuario: string;
  tipo: 'solicitud' | 'aprobacion' | 'rechazo' | 'pago' | 'sistema' | 'documento';
  titulo: string;
  mensaje: string;
  leida: boolean;
  accion?: {
    tipo: string;
    url: string;
  };
  relacionadoCon?: {
    entidad: string;
    entidadId: string;
  };
  fechaCreacion: Date;
}

export interface FiltrosNotificaciones {
  tipo?: string;
  leida?: boolean;
  fechaDesde?: string;
  fechaHasta?: string;
}

// HU-016: Tipos de Calendario
export interface EventoCalendario {
  id: string;
  solicitud: SolicitudPago;
  fecha: Date;
  tipo: 'solicitud' | 'vencimiento' | 'pago';
  color: string;
}

// HU-017: Tipos de Dashboard Mejorado
export interface MetricasDashboard {
  solicitudesPendientes: number;
  solicitudesAprobadas: number;
  solicitudesRechazadas: number;
  solicitudesPagadas: number;
  montoTotalMes: number;
  montoTotalAnio: number;
  proveedoresActivos: number;
  tendenciaSemanal: TendenciaMetrica[];
}

export interface TendenciaMetrica {
  fecha: string;
  solicitudes: number;
  monto: number;
}

export interface EstadisticaPorEstado {
  estado: string;
  cantidad: number;
  porcentaje: number;
}
