// HU-008: API para exportar solicitudes validadas - Sprint 4
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../../lib/dbConnect';
import { SolicitudPago } from '../../../../models';
import { getUserFromRequest } from '../../../../utils/auth';

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    
    const user = await getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    if (user.rol !== 2) { // Solo supervisores pueden exportar
      return NextResponse.json({ error: 'Sin permisos de supervisor' }, { status: 403 });
    }

    // Exportar solicitudes validadas para gestión externa
    const solicitudesValidadas = await SolicitudPago.find({
      estado: { $in: ['Revisado', 'Requiere corrección'] }
    })
    .populate('proveedor', 'nombre rfc email')
    .populate('solicitante', 'nombre email')
    .populate('revisor', 'nombre email')
    .sort({ fechaAprobacion: -1, fechaRechazo: -1 });

    // Formatear datos para exportación
    const datosExportacion = solicitudesValidadas.map(solicitud => ({
      numeroSolicitud: solicitud.numeroSolicitud,
      proveedor: typeof solicitud.proveedor === 'object' ? solicitud.proveedor.nombre : 'N/A',
      rfc: typeof solicitud.proveedor === 'object' ? solicitud.proveedor.rfc : 'N/A',
      monto: solicitud.monto,
      descripcion: solicitud.descripcion,
      estado: solicitud.estado,
      fechaSolicitud: solicitud.fechaSolicitud,
      fechaValidacion: solicitud.fechaAprobacion || solicitud.fechaRechazo,
      comentarios: solicitud.comentarios,
      solicitante: typeof solicitud.solicitante === 'object' ? solicitud.solicitante.nombre : 'N/A',
      revisor: typeof solicitud.revisor === 'object' ? solicitud.revisor.nombre : 'N/A',
      totalFacturas: solicitud.facturas?.length || 0
    }));

    // Generar CSV para gestión externa
    const headers = [
      'Número Solicitud',
      'Proveedor',
      'RFC',
      'Monto',
      'Descripción',
      'Estado',
      'Fecha Solicitud',
      'Fecha Validación',
      'Comentarios',
      'Solicitante',
      'Revisor',
      'Total Facturas'
    ];

    const csvContent = [
      headers.join(','),
      ...datosExportacion.map(row => [
        row.numeroSolicitud,
        `"${row.proveedor}"`,
        row.rfc,
        row.monto,
        `"${row.descripcion}"`,
        row.estado,
        new Date(row.fechaSolicitud).toLocaleDateString(),
        row.fechaValidacion ? new Date(row.fechaValidacion).toLocaleDateString() : '',
        `"${row.comentarios || ''}"`,
        `"${row.solicitante}"`,
        `"${row.revisor}"`,
        row.totalFacturas
      ].join(','))
    ].join('\n');

    return new NextResponse(csvContent, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="solicitudes_validadas_${new Date().toISOString().split('T')[0]}.csv"`
      }
    });

  } catch (error) {
    console.error('Error al exportar solicitudes:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}