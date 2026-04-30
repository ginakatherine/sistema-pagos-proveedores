// HU-016: API de Calendario
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../lib/dbConnect';
import { SolicitudPago } from '../../../models';
import { getUserFromRequest } from '../../../utils/auth';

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
    const mes = searchParams.get('mes');
    const anio = searchParams.get('anio');
    const usuario = searchParams.get('usuario');
    const proveedor = searchParams.get('proveedor');

    let fechaInicio, fechaFin;
    if (mes && anio) {
      fechaInicio = new Date(parseInt(anio), parseInt(mes) - 1, 1, 0, 0, 0, 0);
      fechaFin = new Date(parseInt(anio), parseInt(mes), 0, 23, 59, 59, 999);
    } else {
      fechaInicio = new Date();
      fechaInicio.setDate(1);
      fechaInicio.setHours(0, 0, 0, 0);
      fechaFin = new Date(fechaInicio.getFullYear(), fechaInicio.getMonth() + 1, 0, 23, 59, 59, 999);
    }

    const rangoFecha = { $gte: fechaInicio, $lte: fechaFin };

    const filtroBase: Record<string, unknown> = {
      $or: [
        { fechaSolicitud: rangoFecha },
        { fechaVencimiento: rangoFecha }
      ]
    };

    const filtro: Record<string, unknown> = { ...filtroBase };

    // Si es Usuario normal (rol 1), solo ve sus propias solicitudes
    if (user.rol === 1) {
      filtro.solicitante = user._id;
    }

    if (usuario && (user.rol === 0 || user.rol === 2)) {
      filtro.solicitante = usuario;
    }
    if (proveedor) filtro.proveedor = proveedor;

    const solicitudes = await SolicitudPago.find(filtro)
      .populate('proveedor', 'nombre')
      .populate('solicitante', 'nombre')
      .sort({ fechaSolicitud: 1 });

    return NextResponse.json({
      success: true,
      data: solicitudes
    });
  } catch (error) {
    console.error('Error al obtener calendario:', error);
    return NextResponse.json(
      { success: false, message: 'Error del servidor' },
      { status: 500 }
    );
  }
}
