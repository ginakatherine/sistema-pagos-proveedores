// HU-006: API para gestión de solicitudes de pago
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../lib/dbConnect';
import { SolicitudPago } from '../../../models';
import { getUserFromRequest } from '../../../utils/auth';

// GET - Listar solicitudes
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

    const { searchParams } = new URL(request.url);
    const estado = searchParams.get('estado');
    
    const filtro: Record<string, unknown> = {};
    
    if (estado) {
      filtro.estado = estado;
    }

    const solicitudes = await SolicitudPago.find(filtro)
      .populate('proveedor', 'nombre ruc contacto')
      .populate('solicitante', 'nombre email')
      .sort({ fechaSolicitud: -1 });

    return NextResponse.json({
      success: true,
      data: solicitudes
    });

  } catch (error) {
    console.error('Error al obtener solicitudes:', error);
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

// POST - Crear nueva solicitud
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const user = await getUserFromRequest(request);
    
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Token inválido' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { proveedor, monto, descripcion, fechaVencimiento, facturas, comentarios } = body;

    if (!proveedor) {
      return NextResponse.json(
        { success: false, message: 'El proveedor es obligatorio' },
        { status: 400 }
      );
    }

    if (!monto || monto <= 0) {
      return NextResponse.json(
        { success: false, message: 'El monto debe ser mayor a 0' },
        { status: 400 }
      );
    }

    if (!descripcion || descripcion.trim() === '') {
      return NextResponse.json(
        { success: false, message: 'La descripción es obligatoria' },
        { status: 400 }
      );
    }

  // Generar número de solicitud
  // Previous implementation used a count which could collide in concurrent requests.
  // Use a timestamp-based unique identifier to avoid duplicate-key errors.
  const numeroSolicitud = `SOL-${Date.now()}`;

    const solicitudData = {
      numeroSolicitud,
      proveedor,
      monto,
      descripcion: descripcion.trim(),
      fechaSolicitud: new Date(),
      fechaVencimiento: fechaVencimiento ? new Date(fechaVencimiento) : undefined,
      estado: 'pendiente',
      solicitante: user._id || '',
      facturas: facturas || [],
      comentarios: comentarios?.trim() || '',
    };

    const nuevaSolicitud = new SolicitudPago(solicitudData);
    const solicitudGuardada = await nuevaSolicitud.save();

    const solicitudCompleta = await SolicitudPago.findById(solicitudGuardada._id)
      .populate('proveedor', 'nombre ruc contacto')
      .populate('solicitante', 'nombre email');

    // Notificación
    const { crearNotificacion } = await import('../../../utils/notificaciones');
    await crearNotificacion({
      usuario: user._id?.toString() || '',
      tipo: 'solicitud',
      titulo: 'Solicitud creada',
      mensaje: `Solicitud ${numeroSolicitud} por $${monto.toFixed(2)}`,
      url: '/solicitudes'
    });

    try {
      const { LogAuditoria } = await import('../../../models');
      await new LogAuditoria({
        usuario: user.email,
        accion: 'CREAR_SOLICITUD',
        entidad: 'SolicitudPago',
        entidadId: solicitudGuardada._id.toString(),
        datosNuevos: {
          numeroSolicitud: solicitudGuardada.numeroSolicitud,
          proveedor: proveedor,
          monto: monto,
          descripcion: descripcion,
        },
        ip: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown',
      }).save();
      } catch {
        // Ignorar errores de auditoría
      }    return NextResponse.json({
      success: true,
      data: solicitudCompleta,
      message: 'Solicitud creada exitosamente'
    }, { status: 201 });

  } catch (error) {
    // Log full error server-side for debugging
    console.error('Error al crear solicitud:', error);

    // Handle Mongoose validation errors explicitly
    if (error instanceof Error && 'name' in error && error.name === 'ValidationError') {
      const mongooseError = error as unknown as { errors: Record<string, { message: string }> };
      const errors = Object.values(mongooseError.errors).map((err) => err.message);
      return NextResponse.json(
        { success: false, message: errors.join(', ') },
        { status: 400 }
      );
    }

    // Handle duplicate key (unique index) errors
    const anyErr = error as { code?: number | string; keyValue?: Record<string, unknown> };
    if (anyErr && (anyErr.code === 11000 || anyErr.code === '11000')) {
      const dupField = anyErr.keyValue ? Object.keys(anyErr.keyValue).join(', ') : 'campo único';
      return NextResponse.json(
        { success: false, message: `Conflicto: valor duplicado en ${dupField}` },
        { status: 409 }
      );
    }

    // Generic 500 for other unexpected errors
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

// DELETE - Eliminar solicitud
export async function DELETE(request: NextRequest) {
  try {
    await dbConnect();
    const user = await getUserFromRequest(request);
    
    if (!user) {
      return NextResponse.json({ success: false, message: 'Token inválido' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, message: 'ID requerido' }, { status: 400 });
    }

    const solicitud = await SolicitudPago.findById(id);
    
    if (!solicitud) {
      return NextResponse.json({ success: false, message: 'Solicitud no encontrada' }, { status: 404 });
    }

    if (solicitud.estado !== 'pendiente') {
      return NextResponse.json({ success: false, message: 'Solo se pueden eliminar solicitudes pendientes' }, { status: 400 });
    }

    await SolicitudPago.findByIdAndDelete(id);

    return NextResponse.json({ success: true, message: 'Solicitud eliminada exitosamente' });

  } catch (error) {
    console.error('Error al eliminar solicitud:', error);
    return NextResponse.json({ success: false, message: 'Error interno del servidor' }, { status: 500 });
  }
}
