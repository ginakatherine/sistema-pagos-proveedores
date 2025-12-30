// HU-001, HU-002, HU-004, HU-005, HU-012: Esquemas de validación para todas las HU
import * as yup from 'yup';
import { validarRUC, validarEmail } from './helpers';

// HU-001: Validación para login de usuarios
export const loginSchema = yup.object({
  nombreUsuario: yup.string().required('El email es obligatorio'),
  password: yup
    .string()
    .required('La contraseña es obligatoria')
    .min(6, 'La contraseña debe tener al menos 6 caracteres'),
});

// HU-002: Validación para crear usuario
export const usuarioSchema = yup.object({
  nombre: yup
    .string()
    .required('El nombre es obligatorio')
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(50, 'El nombre no puede exceder 50 caracteres'),
  email: yup
    .string()
    .required('El email es obligatorio')
    .test('email-valido', 'Formato de email inválido', validarEmail),
  password: yup
    .string()
    .required('La contraseña es obligatoria')
    .min(6, 'La contraseña debe tener al menos 6 caracteres'),
  rol: yup
    .number()
    .required('El rol es obligatorio')
    .oneOf([0, 1, 2], 'Rol inválido'),
});

// HU-004, HU-005: Validación para registro y modificación de proveedores
export const proveedorSchema = yup.object({
  nombre: yup
    .string()
    .required('El nombre del proveedor es obligatorio')
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(100, 'El nombre no puede exceder 100 caracteres'),
  ruc: yup
    .string()
    .required('El RUC es obligatorio')
    .test('ruc-valido', 'RUC inválido', validarRUC),
  contacto: yup
    .string()
    .required('El contacto es obligatorio')
    .min(2, 'El contacto debe tener al menos 2 caracteres')
    .max(50, 'El contacto no puede exceder 50 caracteres'),
  email: yup
    .string()
    .optional()
    .test('email-valido', 'Formato de email inválido', (value) => {
      if (!value) return true;
      return validarEmail(value);
    }),
  telefono: yup
    .string()
    .optional()
    .matches(/^[0-9+\-\s()]*$/, 'Formato de teléfono inválido'),
  direccion: yup
    .string()
    .optional()
    .max(200, 'La dirección no puede exceder 200 caracteres'),
});

// Validación para solicitudes de pago
export const solicitudPagoSchema = yup.object({
  proveedor: yup
    .string()
    .required('El proveedor es obligatorio'),
  monto: yup
    .number()
    .required('El monto es obligatorio')
    .positive('El monto debe ser positivo')
    .min(0.01, 'El monto debe ser mayor a 0'),
  descripcion: yup
    .string()
    .required('La descripción es obligatoria')
    .min(10, 'La descripción debe tener al menos 10 caracteres')
    .max(500, 'La descripción no puede exceder 500 caracteres'),
  fechaVencimiento: yup
    .date()
    .optional()
    .min(new Date(), 'La fecha de vencimiento debe ser futura'),
});

// Validación para empleados
export const empleadoSchema = yup.object({
  nombre: yup
    .string()
    .required('El nombre del empleado es obligatorio')
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(50, 'El nombre no puede exceder 50 caracteres'),
  cedula: yup
    .string()
    .required('La cédula es obligatoria')
    .matches(/^[0-9]{10}$/, 'La cédula debe tener 10 dígitos'),
  cargo: yup
    .string()
    .required('El cargo es obligatorio')
    .min(2, 'El cargo debe tener al menos 2 caracteres')
    .max(50, 'El cargo no puede exceder 50 caracteres'),
  salario: yup
    .number()
    .required('El salario es obligatorio')
    .positive('El salario debe ser positivo')
    .min(450, 'El salario debe ser al menos el salario básico unificado'),
  fechaIngreso: yup
    .date()
    .required('La fecha de ingreso es obligatoria')
    .max(new Date(), 'La fecha de ingreso no puede ser futura'),
});

// Validación para nómina
export const nominaSchema = yup.object({
  empleado: yup
    .string()
    .required('El empleado es obligatorio'),
  periodo: yup
    .string()
    .required('El período es obligatorio')
    .matches(/^(0[1-9]|1[0-2])\/\d{4}$/, 'Formato de período inválido (MM/YYYY)'),
  salarioBase: yup
    .number()
    .required('El salario base es obligatorio')
    .min(0, 'El salario base debe ser positivo'),
  horasExtras: yup
    .number()
    .min(0, 'Las horas extras no pueden ser negativas')
    .default(0),
  bonificaciones: yup
    .number()
    .min(0, 'Las bonificaciones no pueden ser negativas')
    .default(0),
  descuentos: yup
    .number()
    .min(0, 'Los descuentos no pueden ser negativos')
    .default(0),
});

// Validación para cambio de contraseña
export const cambiarPasswordSchema = yup.object({
  passwordActual: yup
    .string()
    .required('La contraseña actual es obligatoria'),
  nuevaPassword: yup
    .string()
    .required('La nueva contraseña es obligatoria')
    .min(6, 'La nueva contraseña debe tener al menos 6 caracteres'),
  confirmarPassword: yup
    .string()
    .required('Confirmar la nueva contraseña es obligatorio')
    .oneOf([yup.ref('nuevaPassword')], 'Las contraseñas no coinciden'),
});
