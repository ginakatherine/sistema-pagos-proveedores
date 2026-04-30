// API para obtener solicitudes detalladas por estado
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../../lib/dbConnect';
import { SolicitudPago } from '../../../../models';
import { getUserFromRequest } from '../../../../utils/auth';
import { UserRole } from '../../../../types';

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    
    const user = await getUserFromRequest(request);
    if (!user || user.rol !== UserRole.ADMIN) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const estado = searchParams.get('estado');
    const fechaInicio = searchParams.get('fechaInicio');
    const fechaFin = searchParams.get('fechaFin');

    if (!estado) {
      return NextResponse.json({ error: 'Estado requerido' }, { status: 400 });
    }

    const filtro: Record<string, unknown> = { estado };
    if (fechaInicio || fechaFin) {
      const rango: Record<string, Date> = {};
      if (fechaInicio) rango.$gte = new Date(fechaInicio);
      if (fechaFin) rango.$lte = new Date(fechaFin);
      filtro.fechaSolicitud = rango;
    }

    const solicitudes = await SolicitudPago.find(filtro)
      .populate('proveedor', 'nombre rfc')
      .sort({ fechaSolicitud: -1 });

    return NextResponse.json({ solicitudes });
  } catch (error) {
    console.error('Error al obtener solicitudes:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
