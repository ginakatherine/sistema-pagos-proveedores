import { format, parseISO, isValid } from 'date-fns';
import { es } from 'date-fns/locale';

/**
 * Formatea una fecha en formato legible en español
 */
export const formatearFecha = (fecha: Date | string): string => {
  const date = typeof fecha === 'string' ? parseISO(fecha) : fecha;
  
  if (!isValid(date)) {
    return 'Fecha inválida';
  }
  
  return format(date, 'dd/MM/yyyy', { locale: es });
};

/**
 * Formatea una fecha con hora en formato legible
 */
export const formatearFechaHora = (fecha: Date | string): string => {
  const date = typeof fecha === 'string' ? parseISO(fecha) : fecha;
  
  if (!isValid(date)) {
    return 'Fecha inválida';
  }
  
  return format(date, 'dd/MM/yyyy HH:mm', { locale: es });
};

/**
 * Formatea un número como moneda
 */
export const formatearMoneda = (monto: number): string => {
  return new Intl.NumberFormat('es-EC', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(monto);
};

/**
 * Formatea un número con separadores de miles
 */
export const formatearNumero = (numero: number): string => {
  return new Intl.NumberFormat('es-EC').format(numero);
};

/**
 * Capitaliza la primera letra de cada palabra
 */
export const capitalizarTexto = (texto: string): string => {
  return texto
    .toLowerCase()
    .split(' ')
    .map(palabra => palabra.charAt(0).toUpperCase() + palabra.slice(1))
    .join(' ');
};

/**
 * Valida un RUC ecuatoriano
 */
export const validarRUC = (ruc: string): boolean => {
  if (!ruc || ruc.length !== 13) return false;
  
  // Validación simplificada para desarrollo - solo verificar que tenga 13 dígitos
  if (process.env.NODE_ENV === 'development') {
    return /^\d{13}$/.test(ruc);
  }
  
  // Validación completa para producción
  const coeficientes = [2, 1, 2, 1, 2, 1, 2, 1, 2];
  let suma = 0;
  
  for (let i = 0; i < 9; i++) {
    let resultado = parseInt(ruc[i]) * coeficientes[i];
    if (resultado > 9) resultado -= 9;
    suma += resultado;
  }
  
  const digitoVerificador = parseInt(ruc[9]);
  const resto = suma % 10;
  const digitoCalculado = resto === 0 ? 0 : 10 - resto;
  
  return digitoCalculado === digitoVerificador;
};

/**
 * Valida un email
 */
export const validarEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Genera un código aleatorio
 */
export const generarCodigo = (longitud: number = 8): string => {
  const caracteres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let resultado = '';
  
  for (let i = 0; i < longitud; i++) {
    resultado += caracteres.charAt(Math.floor(Math.random() * caracteres.length));
  }
  
  return resultado;
};

/**
 * Convierte bytes a formato legible
 */
export const formatearTamañoArchivo = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Retraso para simular operaciones asíncronas en desarrollo
 */
export const delay = (ms: number): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};
