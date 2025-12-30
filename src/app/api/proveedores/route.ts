// HU-004, HU-005: API para gestión completa de proveedores
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../lib/dbConnect';
import { Proveedor } from '../../../models';
import { getUserFromRequest } from '../../../utils/auth';

// HU-004: Registrar nuevo proveedor
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    // Verificar autenticación
    const user = await getUserFromRequest(request);
    
    if (!user || user.rol !== 0) {
      return NextResponse.json(
        { success: false, message: 'Acceso denegado' },
        { status: 403 }
      );
    }

    const body = await request.json();

    // HU-004: Validar datos de entrada
    // await proveedorSchema.validate(body);

    const { 
      nombre, 
      ruc, 
      email, 
      telefono, 
      direccion, 
      cuentaBancaria, 
      contactoPrincipal,
      // Campos legacy para compatibilidad
      contacto
    } = body;

    // HU-004: Verificar duplicidad de RUC
    const existingProveedor = await Proveedor.findOne({ ruc });
    if (existingProveedor) {
      return NextResponse.json(
        { success: false, message: 'Ya existe un proveedor con este RUC' },
        { status: 400 }
      );
    }

    // HU-004: Crear nuevo proveedor
    const nuevoProveedor = new Proveedor({
      nombre,
      ruc,
      email,
      telefono,
      direccion,
      cuentaBancaria,
      contactoPrincipal,
      // Compatibilidad con campos legacy
      contacto: contacto || contactoPrincipal?.nombre,
      activo: true,
      historialCambios: [{
        usuario: user._id?.toString() || '',
        cambios: 'Proveedor creado',
        fecha: new Date()
      }]
    });

    await nuevoProveedor.save();

    // Notificación
    const { crearNotificacion } = await import('../../../utils/notificaciones');
    await crearNotificacion({
      usuario: user._id?.toString() || '',
      tipo: 'sistema',
      titulo: 'Proveedor registrado',
      mensaje: `Proveedor ${nombre} registrado`,
      url: '/proveedores'
    });

    return NextResponse.json({
      success: true,
      message: 'Proveedor registrado correctamente',
      data: nuevoProveedor
    });

  } catch (error: unknown) {
    console.error('Error al registrar proveedor:', error);
    
    if (error instanceof Error && error.name === 'ValidationError') {
      return NextResponse.json(
        { success: false, message: 'Error de validación' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

// HU-004, HU-005: Obtener lista de proveedores o proveedor específico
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
    const id = searchParams.get('id');
    const activo = searchParams.get('activo');
    const search = searchParams.get('search');

    // Si se proporciona un ID, obtener proveedor específico
    if (id) {
      const proveedor = await Proveedor.findById(id);
      
      if (!proveedor) {
        return NextResponse.json(
          { success: false, message: 'Proveedor no encontrado' },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        ...proveedor.toObject()
      });
    }
    
    // Obtener lista de proveedores con filtros
    const filtro: Record<string, unknown> = {};
    
    if (activo !== null) {
      filtro.activo = activo === 'true';
    }
    
    if (search) {
      filtro.$or = [
        { nombre: { $regex: search, $options: 'i' } },
        { ruc: { $regex: search, $options: 'i' } },
        { contacto: { $regex: search, $options: 'i' } }
      ];
    }

    const proveedores = await Proveedor.find(filtro)
      .sort({ nombre: 1 });

    return NextResponse.json({
      success: true,
      data: proveedores
    });

  } catch (error) {
    console.error('Error al obtener proveedores:', error);
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

// HU-005: Actualizar proveedor
export async function PUT(request: NextRequest) {
  try {
    await dbConnect();

    // HU-005: Verificar permisos de administrador para modificaciones
    const user = await getUserFromRequest(request);
    if (!user || user.rol !== 0) {
      return NextResponse.json(
        { success: false, message: 'Acceso denegado' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { id, ...datosActualizacion } = body;

    // HU-005: Validar ID del proveedor
    if (!id) {
      return NextResponse.json(
        { success: false, message: 'ID del proveedor es requerido' },
        { status: 400 }
      );
    }

    // HU-005: Validar datos antes de guardar (temporalmente deshabilitado)
    // await proveedorSchema.validate(datosActualizacion);

    // Obtener proveedor actual para comparar cambios
    const proveedorActual = await Proveedor.findById(id);
    if (!proveedorActual) {
      return NextResponse.json(
        { success: false, message: 'Proveedor no encontrado' },
        { status: 404 }
      );
    }

    // HU-005: Registrar historial de cambios (simplificado)
    const cambios = [`Proveedor actualizado por ${user.email || user.nombre}`];

    // Agregar historial de cambios
    datosActualizacion.$push = {
      historialCambios: {
        usuario: user._id || '',
        cambios: cambios.join(', '),
        fecha: new Date()
      }
    };

    // HU-005: Actualizar proveedor
    const proveedorActualizado = await Proveedor.findByIdAndUpdate(
      id,
      datosActualizacion,
      { new: true }
    );

    return NextResponse.json({
      success: true,
      message: 'Proveedor actualizado correctamente',
      data: proveedorActualizado
    });

  } catch (error: unknown) {
    console.error('Error al actualizar proveedor:', error);
    
    if (error instanceof Error && error.name === 'ValidationError') {
      return NextResponse.json(
        { success: false, message: 'Error de validación' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

// HU-005: Eliminar proveedor
export async function DELETE(request: NextRequest) {
  try {
    await dbConnect();

    // Verificar permisos de administrador para eliminación
    const user = await getUserFromRequest(request);
    if (!user || user.rol !== 0) {
      return NextResponse.json(
        { success: false, message: 'Acceso denegado' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { id } = body;

    // Validar ID del proveedor
    if (!id) {
      return NextResponse.json(
        { success: false, message: 'ID del proveedor es requerido' },
        { status: 400 }
      );
    }

    // Verificar que el proveedor existe
    const proveedor = await Proveedor.findById(id);
    if (!proveedor) {
      return NextResponse.json(
        { success: false, message: 'Proveedor no encontrado' },
        { status: 404 }
      );
    }

    // Eliminar el proveedor
    await Proveedor.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: 'Proveedor eliminado correctamente'
    });

  } catch (error) {
    console.error('Error al eliminar proveedor:', error);
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
