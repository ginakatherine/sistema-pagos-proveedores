// HU-006, HU-007: Modelo de Solicitud de Pago con facturas embebidas
import { Schema } from 'mongoose';
import mongoose from 'mongoose';
import { EstadoSolicitud } from '../types';

const FacturaSchema = new Schema({
  numeroFactura: {
    type: String,
    required: true,
    trim: true,
  },
  urlArchivo: {
    type: String,
    required: true,
  },
  nombreArchivo: {
    type: String,
    required: true,
  },
  fechaSubida: {
    type: Date,
    default: Date.now,
  },
  usuario: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
});

const SolicitudPagoSchema = new Schema({
  numeroSolicitud: {
    type: String,
    required: true,
    unique: true,
  },
  proveedor: {
    type: Schema.Types.ObjectId,
    ref: 'Proveedor',
    required: [true, 'El proveedor es obligatorio'],
  },
  monto: {
    type: Number,
    required: [true, 'El monto es obligatorio'],
    min: [0.01, 'El monto debe ser mayor a 0'],
  },
  descripcion: {
    type: String,
    required: [true, 'La descripción es obligatoria'],
    trim: true,
  },
  fechaSolicitud: {
    type: Date,
    default: Date.now,
  },
  fechaVencimiento: {
    type: Date,
  },
  estado: {
    type: String,
    enum: Object.values(EstadoSolicitud),
    default: EstadoSolicitud.PENDIENTE,
  },
  solicitante: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  revisor: {
    type: Schema.Types.ObjectId,
    ref: 'User',
  },
  facturas: [FacturaSchema],
  comentarios: {
    type: String,
    trim: true,
  },
  fechaAprobacion: {
    type: Date,
  },
  fechaRechazo: {
    type: Date,
  },
  motivoRechazo: {
    type: String,
    trim: true,
  },
}, {
  timestamps: true,
});

// Índices
SolicitudPagoSchema.index({ estado: 1 });
SolicitudPagoSchema.index({ proveedor: 1 });
SolicitudPagoSchema.index({ solicitante: 1 });
SolicitudPagoSchema.index({ fechaSolicitud: -1 });

export const SolicitudPago = mongoose.models.SolicitudPago || mongoose.model('SolicitudPago', SolicitudPagoSchema);