// HU-001, HU-002, HU-003: Verificación de autenticación - API para validar tokens
import { NextResponse } from 'next/server';
import dbConnect from '../../../../lib/dbConnect';
import { User } from '../../../../models';
import { withAuth, AuthenticatedRequest } from '../../../../lib/middleware';

async function handler(req: AuthenticatedRequest) {
  try {
    await dbConnect();

    // HU-001, HU-003: Verificar que el usuario esté autenticado
    if (!req.user) {
      return NextResponse.json(
        { success: false, message: 'Usuario no autenticado' },
        { status: 401 }
      );
    }

    // HU-001, HU-003: Buscar usuario actualizado en la base de datos
    const user = await User.findById(req.user.id).select('-password');

    if (!user || !user.activo) {
      return NextResponse.json(
        { success: false, message: 'Usuario no válido' },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      user: {
        _id: user._id,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol,
        activo: user.activo,
        fechaCreacion: user.createdAt,
        ultimoAcceso: user.ultimoAcceso,
      },
    });

  } catch {
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

export const GET = withAuth(handler);
