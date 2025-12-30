import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '../utils/auth';
import { UserRole } from '../types';

export interface AuthenticatedRequest extends NextRequest {
  user?: {
    id: string;
    email: string;
    rol: UserRole;
    nombre: string;
  };
}

export function withAuth(
  handler: (req: AuthenticatedRequest) => Promise<NextResponse>,
  allowedRoles?: UserRole[]
) {
  return async (req: AuthenticatedRequest) => {
    try {
      // Extraer token del header Authorization
      const authHeader = req.headers.get('Authorization');
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return NextResponse.json(
          { success: false, message: 'Token de autenticación requerido' },
          { status: 401 }
        );
      }

      const token = authHeader.substring(7);
      
      // Verificar token
      try {
        const decoded = verifyToken(token) as {
          id: string;
          email: string;
          rol: UserRole;
          nombre: string;
        };
        
        // Agregar información del usuario a la request
        req.user = {
          id: decoded.id,
          email: decoded.email,
          rol: decoded.rol,
          nombre: decoded.nombre,
        };
      } catch (error: unknown) {
        const err = error as { name?: string; message?: string };
        console.log('Error en middleware de autenticación:', err.name, err.message);
        
        // Manejar diferentes tipos de errores de JWT
        if (err.name === 'TokenExpiredError') {
          return NextResponse.json(
            { success: false, message: 'Token expirado. Por favor, inicie sesión nuevamente.' },
            { status: 401 }
          );
        } else if (err.name === 'JsonWebTokenError') {
          return NextResponse.json(
            { success: false, message: 'Token inválido.' },
            { status: 401 }
          );
        } else {
          return NextResponse.json(
            { success: false, message: 'Error de autenticación.' },
            { status: 401 }
          );
        }
      }

      // Verificar roles si se especificaron
      if (allowedRoles && !allowedRoles.includes(req.user.rol)) {
        return NextResponse.json(
          { success: false, message: 'No tienes permisos para acceder a este recurso' },
          { status: 403 }
        );
      }

      // Continuar con el handler
      return await handler(req);
      
    } catch (error) {
      console.error('Error en middleware de autenticación:', error);
      return NextResponse.json(
        { success: false, message: 'Token inválido' },
        { status: 401 }
      );
    }
  };
}
