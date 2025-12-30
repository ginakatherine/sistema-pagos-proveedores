// HU-014: Modelo de Log de Auditoría
import { Schema, model, models } from 'mongoose';

const LogAuditoriaSchema = new Schema({
  usuario: {
    type: String,
    required: true,
  },
  accion: {
    type: String,
    required: [true, 'La acción es obligatoria'],
    trim: true,
  },
  entidad: {
    type: String,
    required: [true, 'La entidad es obligatoria'],
    trim: true,
  },
  entidadId: {
    type: String,
    required: [true, 'El ID de la entidad es obligatorio'],
  },
  datosAnteriores: {
    type: Schema.Types.Mixed,
  },
  datosNuevos: {
    type: Schema.Types.Mixed,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  ip: {
    type: String,
  },
  userAgent: {
    type: String,
  },
});

// Índices
LogAuditoriaSchema.index({ usuario: 1 });
LogAuditoriaSchema.index({ entidad: 1 });
LogAuditoriaSchema.index({ timestamp: -1 });
LogAuditoriaSchema.index({ accion: 1 });

export const LogAuditoria = models.LogAuditoria || model('LogAuditoria', LogAuditoriaSchema);
