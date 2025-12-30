// HU-015: API para gestión de configuración del sistema
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../lib/dbConnect';
import { ConfiguracionSistema } from '../../../models';
import { getUserFromRequest } from '../../../utils/auth';

// HU-015: Obtener configuración actual del sistema
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const user = await getUserFromRequest(request);
    if (!user || user.rol !== 0) {
      return NextResponse.json(
        { success: false, message: 'Solo administradores pueden ver la configuración' },
        { status: 403 }
      );
    }

    // Buscar configuración existente
    const configuracion = await ConfiguracionSistema.findOne();
    
    if (!configuracion) {
      return NextResponse.json({
        success: false,
        message: 'No hay configuración del sistema. Debe crearla desde el frontend.'
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: configuracion
    });

  } catch {
    return NextResponse.json(
      { success: false, message: 'Error al cargar configuración' },
      { status: 500 }
    );
  }
}

// HU-015: Actualizar configuración del sistema (POST también para compatibilidad)
export async function POST(request: NextRequest) {
  return PUT(request);
}

// HU-015: Actualizar configuración del sistema
export async function PUT(request: NextRequest) {
  try {
    await dbConnect();

    const user = await getUserFromRequest(request);
    if (!user || user.rol !== 0) {
      return NextResponse.json(
        { success: false, message: 'Solo administradores pueden modificar la configuración' },
        { status: 403 }
      );
    }

    const body = await request.json();
    
    // Buscar configuración existente o crear nueva
    let configuracion = await ConfiguracionSistema.findOne();
    if (!configuracion) {
      // Crear nueva configuración con los datos del frontend
      configuracion = new ConfiguracionSistema(body);
    } else {
      // Actualizar configuración existente
      Object.assign(configuracion, body);
    }
    
    // HU-015: Registrar quién hizo el cambio
    configuracion.usuarioModificacion = user._id;
    configuracion.fechaModificacion = new Date();
    
    await configuracion.save();

    return NextResponse.json({
      success: true,
      message: 'Configuración actualizada correctamente',
      data: configuracion
    });

  } catch {
    return NextResponse.json(
      { success: false, message: 'Error al guardar configuración' },
      { status: 500 }
    );
  }
}

// HU-015: Limpiar configuración (solo para desarrollo)
export async function DELETE(request: NextRequest) {
  try {
    await dbConnect();

    const user = await getUserFromRequest(request);
    if (!user || user.rol !== 0) {
      return NextResponse.json(
        { success: false, message: 'Solo administradores pueden limpiar la configuración' },
        { status: 403 }
      );
    }

    // Eliminar configuración existente
    await ConfiguracionSistema.deleteMany({});

    return NextResponse.json({
      success: true,
      message: 'Configuración eliminada. Debe crear una nueva desde el frontend.'
    });

  } catch {
    return NextResponse.json(
      { success: false, message: 'Error al limpiar configuración' },
      { status: 500 }
    );
  }
}