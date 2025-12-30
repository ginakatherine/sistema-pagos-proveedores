// HU-017: API de Métricas de Dashboard
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../../lib/dbConnect';
import { SolicitudPago, Proveedor } from '../../../../models';
import { getUserFromRequest } from '../../../../utils/auth';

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

    const hoy = new Date();
    const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    const inicioAnio = new Date(hoy.getFullYear(), 0, 1);
    const hace7Dias = new Date(hoy.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Si es Usuario normal, solo ve sus datos
    const filtro = user.rol === 1 ? { solicitante: user._id } : {};

    const [solicitudes, proveedores, tendencia] = await Promise.all([
      SolicitudPago.find(filtro),
      Proveedor.countDocuments({ activo: true }),
      SolicitudPago.find({
        ...filtro,
        fechaSolicitud: { $gte: hace7Dias }
      }).sort({ fechaSolicitud: 1 })
    ]);

    const pendientes = solicitudes.filter(s => s.estado === 'pendiente').length;
    const aprobadas = solicitudes.filter(s => s.estado === 'aprobado').length;
    const rechazadas = solicitudes.filter(s => s.estado === 'rechazado').length;
    const pagadas = solicitudes.filter(s => s.estado === 'pagado').length;

    const solicitudesMes = solicitudes.filter(s => 
      new Date(s.fechaSolicitud) >= inicioMes
    );
    const montoMes = solicitudesMes.reduce((sum, s) => sum + s.monto, 0);

    const solicitudesAnio = solicitudes.filter(s => 
      new Date(s.fechaSolicitud) >= inicioAnio
    );
    const montoAnio = solicitudesAnio.reduce((sum, s) => sum + s.monto, 0);

    const tendenciaSemanal = [];
    for (let i = 6; i >= 0; i--) {
      const fecha = new Date(hoy.getTime() - i * 24 * 60 * 60 * 1000);
      const dia = tendencia.filter(s => {
        const fechaSol = new Date(s.fechaSolicitud);
        return fechaSol.toDateString() === fecha.toDateString();
      });
      tendenciaSemanal.push({
        fecha: fecha.toISOString().split('T')[0],
        solicitudes: dia.length,
        monto: dia.reduce((sum, s) => sum + s.monto, 0)
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        solicitudesPendientes: pendientes,
        solicitudesAprobadas: aprobadas,
        solicitudesRechazadas: rechazadas,
        solicitudesPagadas: pagadas,
        montoTotalMes: montoMes,
        montoTotalAnio: montoAnio,
        proveedoresActivos: proveedores,
        tendenciaSemanal
      }
    });
  } catch (error) {
    console.error('Error al obtener métricas:', error);
    return NextResponse.json(
      { success: false, message: 'Error del servidor' },
      { status: 500 }
    );
  }
}
