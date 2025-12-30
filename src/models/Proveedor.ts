// HU-004, HU-005: Modelo de Proveedor para registro y modificación
import { Schema, model, models } from 'mongoose';

const ProveedorSchema = new Schema({
  // HU-004: Nombre de la empresa proveedora
  nombre: {
    type: String,
    required: [true, 'El nombre del proveedor es obligatorio'],
    trim: true,
  },
  // HU-004: RUC/RFC único del proveedor
  ruc: {
    type: String,
    required: [true, 'El RUC/RFC es obligatorio'],
    unique: true,
    trim: true,
  },
  // HU-004: RFC alternativo para compatibilidad
  rfc: {
    type: String,
    trim: true,
  },
  // HU-004: Email principal del proveedor
  email: {
    type: String,
    required: [true, 'El email es obligatorio'],
    lowercase: true,
    trim: true,
  },
  // HU-004: Teléfono principal
  telefono: {
    type: String,
    trim: true,
  },
  // HU-004: Dirección estructurada del proveedor
  direccion: {
    calle: {
      type: String,
      trim: true,
    },
    ciudad: {
      type: String,
      trim: true,
    },
    estado: {
      type: String,
      trim: true,
    },
    codigoPostal: {
      type: String,
      trim: true,
    },
    pais: {
      type: String,
      default: 'México',
      trim: true,
    }
  },
  // HU-004: Información bancaria del proveedor
  cuentaBancaria: {
    banco: {
      type: String,
      trim: true,
    },
    numeroCuenta: {
      type: String,
      trim: true,
    }
  },
  // HU-004: Contacto principal estructurado
  contactoPrincipal: {
    nombre: {
      type: String,
      trim: true,
    },
    puesto: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
    },
    telefono: {
      type: String,
      trim: true,
    }
  },
  // HU-004: Contacto simple para compatibilidad con datos existentes
  contacto: {
    type: String,
    trim: true,
  },
  // HU-005: Estado activo/inactivo para modificaciones
  activo: {
    type: Boolean,
    default: true,
  },
  // HU-005: Historial de cambios del proveedor
  historialCambios: [{
    usuario: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    cambios: {
      type: String,
      required: true
    },
    fecha: {
      type: Date,
      default: Date.now
    }
  }],
  // HU-009: Documentos adicionales para expedientes
  documentos: [{
    tipo: {
      type: String,
      enum: ['contrato', 'certificado', 'documento_legal', 'identificacion', 'comprobante_bancario', 'registro_mercantil', 'estados_financieros'],
      required: true
    },
    nombreArchivo: {
      type: String,
      required: true
    },
    urlArchivo: {
      type: String,
      required: true
    },
    fechaSubida: {
      type: Date,
      default: Date.now
    },
    subidoPor: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    requerido: {
      type: Boolean,
      default: false
    },
    estado: {
      type: String,
      enum: ['pendiente', 'aprobado', 'rechazado'],
      default: 'pendiente'
    },
    observaciones: {
      type: String
    }
  }]
}, {
  timestamps: true,
});

// HU-004: Índices para búsquedas eficientes de proveedores
// Nota: ruc ya tiene unique: true, no necesita índice adicional
ProveedorSchema.index({ nombre: 1 });
// HU-005: Índice para filtrar proveedores activos/inactivos
ProveedorSchema.index({ activo: 1 });

export const Proveedor = models.Proveedor || model('Proveedor', ProveedorSchema);
