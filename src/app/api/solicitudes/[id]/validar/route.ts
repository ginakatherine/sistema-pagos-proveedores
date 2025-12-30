// HU-008: API para validar solicitudes de pago - Sprint 4
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../../../lib/dbConnect';
import { SolicitudPago } from '../../../../../models';
import { getUserFromRequest } from '../../../../../utils/auth';
import { EstadoSolicitud, UserRole } from '../../../../../types';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const { id } = await params;
    
    // Obtener usuario autenticado usando la función existente
    const usuario = await getUserFromRequest(request);
    if (!usuario) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    // Solo Supervisores (rol 2) y Administradores (rol 0) pueden validar solicitudes
    if (usuario.rol !== UserRole.SUPERVISOR && usuario.rol !== UserRole.ADMIN) {
      return NextResponse.json({ error: 'Sin permisos. Solo Supervisores y Administradores' }, { status: 403 });
    }

    const { estado, comentarios } = await request.json();

    // Validar datos obligatorios
    if (!estado || !comentarios?.trim()) {
      return NextResponse.json({ error: 'Estado y comentarios son obligatorios' }, { status: 400 });
    }

    // Cambiar estado: Pendiente -> Revisado/Requiere corrección
    const estadosValidos = [EstadoSolicitud.REVISADO, EstadoSolicitud.REQUIERE_CORRECCION];
    if (!estadosValidos.includes(estado)) {
      return NextResponse.json({ error: 'Estado no válido' }, { status: 400 });
    }

    const solicitud = await SolicitudPago.findById(id).populate('proveedor solicitante');
    if (!solicitud) {
      return NextResponse.json({ error: 'Solicitud no encontrada' }, { status: 404 });
    }

    // Actualizar solicitud con validación
    solicitud.estado = estado;
    solicitud.comentarios = comentarios;
    solicitud.revisor = usuario._id;
    solicitud.fechaAprobacion = estado === 'aprobado' ? new Date() : undefined;
    solicitud.fechaRechazo = estado === 'rechazado' ? new Date() : undefined;
    solicitud.motivoRechazo = estado === 'rechazado' ? comentarios : undefined;

    await solicitud.save();

    // Notificación
    const { crearNotificacion } = await import('../../../../../utils/notificaciones');
    await crearNotificacion({
      usuario: solicitud.solicitante._id.toString(),
      tipo: estado === EstadoSolicitud.REVISADO ? 'aprobacion' : 'rechazo',
      titulo: estado === EstadoSolicitud.REVISADO ? 'Solicitud revisada' : 'Requiere corrección',
      mensaje: `Solicitud ${solicitud.numeroSolicitud} ${estado.toLowerCase()}`,
      url: '/solicitudes'
    });

    return NextResponse.json({
      message: 'Solicitud validada exitosamente',
      solicitud: {
        _id: solicitud._id,
        numeroSolicitud: solicitud.numeroSolicitud,
        estado: solicitud.estado,
        comentarios: solicitud.comentarios,
        revisor: usuario.nombre,
        fechaValidacion: estado === 'aprobado' ? solicitud.fechaAprobacion : solicitud.fechaRechazo
      }
    });

  } catch (error) {
    console.error('Error al validar solicitud:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}