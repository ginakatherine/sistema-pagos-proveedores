// HU-012, HU-013: Modelo de Empleado para gestión de nómina
import { Schema, model, models } from 'mongoose';

const EmpleadoSchema = new Schema({
  cedula: {
    type: String,
    required: [true, 'La cédula es obligatoria'],
    unique: true,
    trim: true,
    match: [/^\d{10}$/, 'La cédula debe tener 10 dígitos']
  },
  nombres: {
    type: String,
    required: [true, 'Los nombres son obligatorios'],
    trim: true,
    maxlength: [50, 'Los nombres no pueden exceder 50 caracteres']
  },
  apellidos: {
    type: String,
    required: [true, 'Los apellidos son obligatorios'],
    trim: true,
    maxlength: [50, 'Los apellidos no pueden exceder 50 caracteres']
  },
  email: {
    type: String,
    required: [true, 'El email es obligatorio'],
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Formato de email inválido']
  },
  telefono: {
    type: String,
    trim: true,
    maxlength: [15, 'El teléfono no puede exceder 15 caracteres']
  },
  fechaIngreso: {
    type: Date,
    required: [true, 'La fecha de ingreso es obligatoria']
  },
  cargo: {
    type: String,
    required: [true, 'El cargo es obligatorio'],
    trim: true,
    maxlength: [100, 'El cargo no puede exceder 100 caracteres']
  },
  departamento: {
    type: String,
    required: [true, 'El departamento es obligatorio'],
    trim: true,
    maxlength: [50, 'El departamento no puede exceder 50 caracteres']
  },
  sueldoBase: {
    type: Number,
    required: [true, 'El sueldo base es obligatorio'],
    min: [0, 'El sueldo base debe ser positivo']
  },
  tipoContrato: {
    type: String,
    enum: ['indefinido', 'fijo', 'temporal'],
    default: 'indefinido'
  },
  activo: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Índices para optimizar consultas
// Nota: cedula ya tiene unique: true, no necesita índice adicional
EmpleadoSchema.index({ activo: 1 });
EmpleadoSchema.index({ departamento: 1 });

export const Empleado = models.Empleado || model('Empleado', EmpleadoSchema);
