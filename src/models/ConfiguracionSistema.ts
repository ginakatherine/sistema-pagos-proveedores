// HU-015: Modelo de Configuración del Sistema
import { Schema, model, models } from 'mongoose';

const ConfiguracionSistemaSchema = new Schema({
  // HU-015: Gestión General del Sistema
  nombreEmpresa: {
    type: String,
    required: true,
    default: 'Inmoconstrucciones Cia. Ltda.'
  },
  ruc: {
    type: String,
    required: true,
    default: ''
  },
  direccion: {
    type: String,
    default: ''
  },
  telefono: {
    type: String,
    default: ''
  },
  emailCorporativo: {
    type: String,
    default: ''
  },
  nombreSistema: {
    type: String,
    default: 'Sistema de Pagos a Proveedores'
  },
  monedaPrincipal: {
    type: String,
    enum: ['USD', 'EUR'],
    default: 'USD'
  },
  formatoFecha: {
    type: String,
    enum: ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'],
    default: 'DD/MM/YYYY'
  },
  zonaHoraria: {
    type: String,
    default: 'America/Guayaquil'
  },
  
  // HU-015: Gestión de Usuarios y Roles
  longitudMinima: {
    type: Number,
    min: 6,
    max: 20,
    default: 8
  },
  requiereCaracteresEspeciales: {
    type: Boolean,
    default: true
  },
  expiracionDias: {
    type: Number,
    min: 30,
    max: 365,
    default: 90
  },
  tiempoSesion: {
    type: Number,
    default: 480 // 8 horas en minutos
  },
  intentosLoginMax: {
    type: Number,
    min: 1,
    max: 10,
    default: 3
  },
  dobleFactorObligatorio: {
    type: Boolean,
    default: false
  },
  
  // HU-015: Parámetros Operativos
  limiteUsuario: {
    type: Number,
    default: 1000
  },
  limiteSupervisor: {
    type: Number,
    default: 10000
  },
  limiteAdministrador: {
    type: Number,
    default: 100000
  },
  montoMinimoAnticipo: {
    type: Number,
    default: 100
  },
  montoMaximoAnticipo: {
    type: Number,
    default: 50000
  },
  porcentajeMaximoAnticipo: {
    type: Number,
    min: 1,
    max: 100,
    default: 50
  },
  estadosPersonalizados: {
    type: [String],
    default: ['Pendiente', 'Aprobado', 'Rechazado', 'Pagado']
  },
  
  // HU-015: Personalización de Interfaz
  logoUrl: {
    type: String,
    default: ''
  },
  colorPrimario: {
    type: String,
    default: '#4F46E5'
  },
  pieReportes: {
    type: String,
    default: 'Generado por Sistema de Pagos a Proveedores'
  },
  mostrarLogo: {
    type: Boolean,
    default: true
  },
  
  // HU-015: Gestión de Notificaciones
  emailActivo: {
    type: Boolean,
    default: true
  },
  smsActivo: {
    type: Boolean,
    default: false
  },
  pushActivo: {
    type: Boolean,
    default: true
  },
  alertaVencimiento: {
    type: Boolean,
    default: true
  },
  alertaNuevasSolicitudes: {
    type: Boolean,
    default: true
  },
  alertaAprobaciones: {
    type: Boolean,
    default: true
  },
  alertaErrores: {
    type: Boolean,
    default: true
  },
  emailAdmin: {
    type: String,
    default: 'admin@inmoconstrucciones.com'
  },
  
  // HU-015: Auditoría y Registro
  nivelAuditoria: {
    type: String,
    enum: ['basico', 'completo', 'avanzado'],
    default: 'completo'
  },
  retencionDias: {
    type: Number,
    min: 30,
    max: 3650,
    default: 365
  },
  registroAccesos: {
    type: Boolean,
    default: true
  },
  registroCambios: {
    type: Boolean,
    default: true
  },
  registroAprobaciones: {
    type: Boolean,
    default: true
  },
  exportarCSV: {
    type: Boolean,
    default: true
  },
  
  // HU-015: Control de cambios
  usuarioModificacion: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  fechaModificacion: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

export const ConfiguracionSistema = models.ConfiguracionSistema || model('ConfiguracionSistema', ConfiguracionSistemaSchema);