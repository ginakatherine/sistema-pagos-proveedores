// API para gestión de auditoría del sistema
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../lib/dbConnect';
import { LogAuditoria } from '../../../models';
import { getUserFromRequest } from '../../../utils/auth';
import { tienePermiso } from '../../../utils/permisos';

// GET - Consultar logs de auditoría
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    // Verificar autenticación
    const user = await getUserFromRequest(request);
    
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Token inválido' },
        { status: 401 }
      );
    }

    // Verificar permisos para acceder a los logs de auditoría
    if (!tienePermiso(user.rol, 'auditoria', 'ver')) {
      return NextResponse.json(
        { success: false, message: 'No tienes permisos para acceder a los logs de auditoría' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const usuario = searchParams.get('usuario');
    const accion = searchParams.get('accion');
    const entidad = searchParams.get('entidad');
    const fechaDesde = searchParams.get('fechaDesde');
    const fechaHasta = searchParams.get('fechaHasta');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const exportar = searchParams.get('export') === 'true';

    // Construir filtros
    const filtros: Record<string, unknown> = {};
    
    if (usuario) {
      filtros.usuario = { $regex: usuario, $options: 'i' };
    }
    
    if (accion) {
      filtros.accion = accion;
    }
    
    if (entidad) {
      filtros.entidad = entidad;
    }
    
    if (fechaDesde || fechaHasta) {
      const timestampFilter: { $gte?: Date; $lte?: Date } = {};
      if (fechaDesde) {
        timestampFilter.$gte = new Date(fechaDesde);
      }
      if (fechaHasta) {
        // Añadir 23:59:59 al final del día
        const fechaFin = new Date(fechaHasta);
        fechaFin.setHours(23, 59, 59, 999);
        timestampFilter.$lte = fechaFin;
      }
      filtros.timestamp = timestampFilter;
    }

    if (exportar) {
      // Exportar todos los logs que coincidan con los filtros
      const logs = await LogAuditoria.find(filtros)
        .sort({ timestamp: -1 })
        .limit(10000); // Limitar a 10,000 registros para evitar problemas de memoria

      return NextResponse.json({
        success: true,
        data: logs,
        message: 'Logs de auditoría exportados exitosamente'
      });
    } else {
      // Paginación normal
      const skip = (page - 1) * limit;
      
      const [logs, total] = await Promise.all([
        LogAuditoria.find(filtros)
          .sort({ timestamp: -1 })
          .skip(skip)
          .limit(limit),
        LogAuditoria.countDocuments(filtros)
      ]);

      const totalPages = Math.ceil(total / limit);

      return NextResponse.json({
        success: true,
        data: logs,
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1
        }
      });
    }

  } catch {
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}