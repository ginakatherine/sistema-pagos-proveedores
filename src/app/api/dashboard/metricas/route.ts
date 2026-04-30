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

    // Obtener parámetro de rango (por defecto 'hoy')
    const { searchParams } = new URL(request.url);
    const rango = searchParams.get('rango') || 'hoy';

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const finHoy = new Date(hoy);
    finHoy.setHours(23, 59, 59, 999);

    const inicioSemana = new Date(hoy);
    inicioSemana.setDate(hoy.getDate() - hoy.getDay());
    
    const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    const inicioAnio = new Date(hoy.getFullYear(), 0, 1);
    const hace7Dias = new Date(hoy.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Determinar fecha de inicio según el rango seleccionado
    let fechaInicio: Date;
    let fechaFin = new Date();
    
    switch (rango) {
      case 'hoy':
        fechaInicio = hoy;
        fechaFin = finHoy;
        break;
      case 'semana':
        fechaInicio = inicioSemana;
        break;
      case 'mes':
        fechaInicio = inicioMes;
        break;
      case 'anio':
        fechaInicio = inicioAnio;
        break;
      default:
        fechaInicio = hoy;
        fechaFin = finHoy;
    }

    // Si es Usuario normal, solo ve sus datos
    const filtro = user.rol === 1 ? { solicitante: user._id } : {};

    // Obtener todas las solicitudes
    const [todasSolicitudes, proveedores, tendencia, solicitudesMes, solicitudesAnio] = await Promise.all([
      SolicitudPago.find(filtro),
      Proveedor.countDocuments({ activo: true }),
      SolicitudPago.find({
        ...filtro,
        $or: [
          { fechaSolicitud: { $gte: hace7Dias } },
          { createdAt: { $gte: hace7Dias } }
        ]
      }).sort({ fechaSolicitud: 1 }),
      SolicitudPago.find({
        ...filtro,
        fechaSolicitud: { $gte: inicioMes }
      }),
      SolicitudPago.find({
        ...filtro,
        fechaSolicitud: { $gte: inicioAnio }
      })
    ]);

    // Pendientes: TODAS sin importar la fecha (están esperando acción)
    const pendientes = todasSolicitudes.filter(s => s.estado === 'pendiente').length;
    
    // Aprobadas/Rechazadas: filtrar por fecha de VALIDACIÓN en el rango
    const aprobadas = todasSolicitudes.filter(s => {
      if (s.estado !== 'aprobado' && s.estado !== 'revisado') return false;
      const fechaValidacion = s.fechaAprobacion || s.updatedAt;
      return fechaValidacion >= fechaInicio && fechaValidacion <= fechaFin;
    }).length;
    
    const rechazadas = todasSolicitudes.filter(s => {
      if (s.estado !== 'rechazado' && s.estado !== 'requiere_correccion') return false;
      const fechaValidacion = s.fechaRechazo || s.updatedAt;
      return fechaValidacion >= fechaInicio && fechaValidacion <= fechaFin;
    }).length;
    
    const pagadas = todasSolicitudes.filter(s => {
      if (s.estado !== 'pagado') return false;
      const fechaPago = s.updatedAt;
      return fechaPago >= fechaInicio && fechaPago <= fechaFin;
    }).length;

    // Montos: usar fechaSolicitud para consistencia
    const solicitudesRango = todasSolicitudes.filter(s => {
      const fecha = new Date(s.fechaSolicitud);
      return fecha >= fechaInicio && fecha <= fechaFin;
    });
    const montoRango = solicitudesRango.reduce((sum, s) => sum + s.monto, 0);

    // Montos de mes y año para comparación
    const montoMes = solicitudesMes.reduce((sum, s) => sum + s.monto, 0);
    const montoAnio = solicitudesAnio.reduce((sum, s) => sum + s.monto, 0);

    const tendenciaSemanal = [];
    for (let i = 6; i >= 0; i--) {
      const fecha = new Date(hoy.getTime() - i * 24 * 60 * 60 * 1000);
      fecha.setHours(0, 0, 0, 0);
      const fechaFin = new Date(fecha);
      fechaFin.setHours(23, 59, 59, 999);
      
      const dia = tendencia.filter(s => {
        const fechaSol = new Date(s.fechaSolicitud || s.createdAt);
        return fechaSol >= fecha && fechaSol <= fechaFin;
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
        montoTotalRango: montoRango,
        montoTotalMes: montoMes,
        montoTotalAnio: montoAnio,
        proveedoresActivos: proveedores,
        tendenciaSemanal,
        rango,
        fechaInicio: fechaInicio.toISOString(),
        fechaFin: fechaFin.toISOString()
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
