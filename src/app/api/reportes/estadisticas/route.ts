// HU-010: API para reportes estadísticos del sistema - Sprint 4
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../../lib/dbConnect';
import { SolicitudPago, Proveedor, Empleado } from '../../../../models';
import { getUserFromRequest } from '../../../../utils/auth';
import { UserRole } from '../../../../types';

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    
    // Validar que sea administrador
    const user = await getUserFromRequest(request);
    if (!user || user.rol !== UserRole.ADMIN) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const fechaInicio = searchParams.get('fechaInicio');
    const fechaFin = searchParams.get('fechaFin');

    // Construir filtro de fechas
    const filtroFechas: Record<string, { $gte?: Date; $lte?: Date }> = {};
    if (fechaInicio || fechaFin) {
      filtroFechas.fechaSolicitud = {};
      if (fechaInicio) filtroFechas.fechaSolicitud.$gte = new Date(fechaInicio);
      if (fechaFin) filtroFechas.fechaSolicitud.$lte = new Date(fechaFin);
    }

    // Obtener estadísticas de solicitudes por estado
    const solicitudesPorEstado = await SolicitudPago.aggregate([
      { $match: filtroFechas },
      { 
        $group: { 
          _id: '$estado', 
          total: { $sum: 1 },
          montoTotal: { $sum: '$monto' }
        } 
      }
    ]);

    // Total de proveedores activos
    const totalProveedores = await Proveedor.countDocuments({ activo: true });
    
    // Total de empleados
    const totalEmpleados = await Empleado.countDocuments();

    // Total general de solicitudes
    const totalSolicitudes = await SolicitudPago.countDocuments(filtroFechas);

    return NextResponse.json({
      solicitudesPorEstado,
      totalProveedores,
      totalEmpleados,
      totalSolicitudes,
      periodo: {
        fechaInicio: fechaInicio || 'Sin filtro',
        fechaFin: fechaFin || 'Sin filtro'
      }
    });

  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
