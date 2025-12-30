// HU-001, HU-002: Utilidades de autenticación para todas las HU del sistema
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { NextRequest } from 'next/server';
import { User } from '../types';

const JWT_SECRET = process.env.JWT_SECRET!;

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET no está definido en las variables de entorno');
}

/**
 * HU-002: Hashea una contraseña usando bcrypt para almacenar usuarios
 */
export const hashPassword = async (password: string): Promise<string> => {
  const saltRounds = 12;
  return await bcrypt.hash(password, saltRounds);
};

/**
 * HU-001: Verifica una contraseña contra su hash para login
 */
export const verifyPassword = async (password: string, hashedPassword: string): Promise<boolean> => {
  return await bcrypt.compare(password, hashedPassword);
};

/**
 * HU-001: Genera un token JWT para un usuario autenticado
 */
export const generateToken = (user: Partial<User>): string => {
  const payload = {
    id: user._id,
    email: user.email,
    rol: user.rol,
    nombre: user.nombre,
  };

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: '7d', // Token válido por 7 días
  });
};

/**
 * HU-001, HU-004, HU-005, HU-012, HU-013: Verifica y decodifica un token JWT para todas las HU protegidas
 */
export const verifyToken = (token: string) => {
  return jwt.verify(token, JWT_SECRET);
};

/**
 * HU-001: Extrae el token del header Authorization
 */
export const extractTokenFromHeader = (authHeader: string | undefined): string | null => {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.substring(7);
};

/**
 * HU-004, HU-005, HU-012, HU-013: Extrae y verifica el usuario desde una NextRequest para APIs protegidas
 */
export const getUserFromRequest = async (request: NextRequest): Promise<User | null> => {
  try {
    const authHeader = request.headers.get('authorization');
    const token = extractTokenFromHeader(authHeader || '');
    
    if (!token) {
      return null;
    }
    
    const decoded = verifyToken(token) as { id: string; email: string; rol: number; nombre: string };
    
    // Importar el modelo User y dbConnect dinámicamente
    const { default: dbConnect } = await import('../lib/dbConnect');
    const { User } = await import('../models');
    
    await dbConnect();
    const user = await User.findById(decoded.id);
    
    return user;
  } catch {
    return null;
  }
};
