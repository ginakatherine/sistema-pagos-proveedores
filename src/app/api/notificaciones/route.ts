// HU-011: API de Notificaciones
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../lib/dbConnect';
import { Notificacion } from '../../../models';
import { getUserFromRequest } from '../../../utils/auth';

// GET - Obtener notificaciones del usuario
export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    const user = await getUserFromRequest(request);
    
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'No autorizado' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const tipo = searchParams.get('tipo');
    const leida = searchParams.get('leida');

    const filtro: Record<string, unknown> = { usuario: user._id };
    if (tipo) filtro.tipo = tipo;
    if (leida !== null) filtro.leida = leida === 'true';

    const notificaciones = await Notificacion.find(filtro)
      .sort({ fechaCreacion: -1 })
      .limit(30);

    const noLeidas = await Notificacion.countDocuments({
      usuario: user._id?.toString() || '',
      leida: false
    });

    return NextResponse.json({
      success: true,
      data: notificaciones,
      noLeidas
    });
  } catch (error) {
    console.error('Error al obtener notificaciones:', error);
    return NextResponse.json(
      { success: false, message: 'Error del servidor' },
      { status: 500 }
    );
  }
}

// PATCH - Marcar notificaciones como leídas
export async function PATCH(request: NextRequest) {
  try {
    await dbConnect();
    const user = await getUserFromRequest(request);
    
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'No autorizado' },
        { status: 401 }
      );
    }

    const { ids, todas } = await request.json();

    if (todas) {
      await Notificacion.updateMany(
        { usuario: user._id },
        { leida: true }
      );
    } else if (ids && ids.length > 0) {
      await Notificacion.updateMany(
        { _id: { $in: ids }, usuario: user._id },
        { leida: true }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Notificaciones actualizadas'
    });
  } catch (error) {
    console.error('Error al actualizar notificaciones:', error);
    return NextResponse.json(
      { success: false, message: 'Error del servidor' },
      { status: 500 }
    );
  }
}
