// HU-001, HU-002, HU-003: Modelo de Usuario del sistema
import { Schema, model, models } from 'mongoose';
import { UserRole } from '../types';

const UserSchema = new Schema({
  // HU-002: Nombre completo del usuario
  nombre: {
    type: String,
    required: [true, 'El nombre es obligatorio'],
    trim: true,
  },
  // HU-001, HU-002: Email único para autenticación
  email: {
    type: String,
    required: [true, 'El email es obligatorio'],
    unique: true,
    lowercase: true,
    trim: true,
  },
  // HU-001, HU-002: Contraseña hasheada
  password: {
    type: String,
    required: [true, 'La contraseña es obligatoria'],
    minlength: [6, 'La contraseña debe tener al menos 6 caracteres'],
  },
  // HU-002, HU-003: Rol para control de permisos
  rol: {
    type: Number,
    enum: [UserRole.ADMIN, UserRole.USUARIO, UserRole.SUPERVISOR],
    default: UserRole.USUARIO,
  },
  // HU-003: Estado activo/inactivo del usuario
  activo: {
    type: Boolean,
    default: true,
  },
  // HU-001: Registro del último acceso para auditoría
  ultimoAcceso: {
    type: Date,
  },
}, {
  timestamps: true,
});

// HU-001, HU-002, HU-003: Índices para búsquedas eficientes
// Nota: email ya tiene unique: true, no necesita índice adicional
UserSchema.index({ activo: 1 });
UserSchema.index({ rol: 1 });

export const User = models.User || model('User', UserSchema);
