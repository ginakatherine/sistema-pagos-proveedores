import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../../../lib/dbConnect';
import { User, LogAuditoria } from '../../../../../models';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

// GET: Obtener usuario específico
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    await dbConnect();

    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ success: false, message: 'Token requerido' }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string };
    const userCheck = await User.findById(decoded.id);
    
    if (!userCheck || userCheck.rol !== 0) {
      return NextResponse.json({ success: false, message: 'No autorizado' }, { status: 403 });
    }

    const { id } = await params;
    const usuario = await User.findById(id).select('-password');
    if (!usuario) {
      return NextResponse.json({ success: false, message: 'Usuario no encontrado' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: usuario });
  } catch (error) {
    console.error('Error al obtener usuario:', error);
    return NextResponse.json({ success: false, message: 'Error interno del servidor' }, { status: 500 });
  }
}

// PUT: Actualizar usuario completo - HU-002
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    await dbConnect();

    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ success: false, message: 'Token requerido' }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string };
    const adminUser = await User.findById(decoded.id);
    
    if (!adminUser || adminUser.rol !== 0) {
      return NextResponse.json({ success: false, message: 'No autorizado' }, { status: 403 });
    }

    const body = await request.json();
    const { nombre, email, rol, activo, password } = body;

    // Obtener usuario actual para comparación y auditoría
    const { id } = await params;
    const usuarioActual = await User.findById(id);
    if (!usuarioActual) {
      return NextResponse.json({ success: false, message: 'Usuario no encontrado' }, { status: 404 });
    }

    // Validaciones básicas
    if (!nombre || !email) {
      return NextResponse.json({ 
        success: false, 
        message: 'Nombre y email son requeridos' 
      }, { status: 400 });
    }

    // Verificar si el email ya existe (excepto el usuario actual)
    if (email !== usuarioActual.email) {
      const existingUser = await User.findOne({ email, _id: { $ne: id } });
      if (existingUser) {
        return NextResponse.json({ 
          success: false, 
          message: 'El email ya está registrado por otro usuario' 
        }, { status: 400 });
      }
    }

    // Preparar datos de actualización
    const updateData: Record<string, unknown> = {
      nombre,
      email,
      fechaActualizacion: new Date()
    };

    // Solo admin puede cambiar rol y estado
    if (rol !== undefined) updateData.rol = rol;
    if (activo !== undefined) updateData.activo = activo;

    // Actualizar password si se proporciona
    if (password && password.trim() !== '') {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    ).select('-password');

    // Registrar cambios en auditoría - HU-002: Historial de cambios
    const cambios = [];
    if (nombre !== usuarioActual.nombre) cambios.push(`Nombre: ${usuarioActual.nombre || 'N/A'} → ${nombre}`);
    if (email !== usuarioActual.email) cambios.push(`Email: ${usuarioActual.email} → ${email}`);
    if (rol !== undefined && rol !== usuarioActual.rol) {
      const roles = { 0: 'Administrador', 1: 'Usuario', 2: 'Supervisor' };
      cambios.push(`Rol: ${roles[usuarioActual.rol as keyof typeof roles]} → ${roles[rol as keyof typeof roles]}`);
    }
    if (activo !== undefined && activo !== usuarioActual.activo) {
      cambios.push(`Estado: ${usuarioActual.activo ? 'Activo' : 'Inactivo'} → ${activo ? 'Activo' : 'Inactivo'}`);
    }
    if (password) cambios.push('Password actualizado');

    // Crear log de auditoría (comentado temporalmente para debugging)
    /*
    if (cambios.length > 0) {
      await LogAuditoria.create({
        usuario: decoded.id,
        accion: 'ACTUALIZAR_USUARIO',
        entidad: 'USUARIOS',
        entidadId: params.id,
        datosAnteriores: {
          nombre: usuarioActual.nombre,
          apellido: usuarioActual.apellido,
          email: usuarioActual.email,
          rol: usuarioActual.rol,
          activo: usuarioActual.activo
        },
        datosNuevos: updateData
      });
    }
    */

    return NextResponse.json({
      success: true,
      data: updatedUser,
      message: 'Usuario actualizado exitosamente'
    });
    
  } catch (error) {
    console.error('Error completo al actualizar usuario:', error);
    console.error('Stack trace:', (error as Error).stack);
    return NextResponse.json({ 
      success: false, 
      message: 'Error interno del servidor',
      debug: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined
    }, { status: 500 });
  }
}

// DELETE: Eliminar usuario (soft delete)
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    await dbConnect();

    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ success: false, message: 'Token requerido' }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string };
    const adminUser = await User.findById(decoded.id);
    
    if (!adminUser || adminUser.rol !== 0) {
      return NextResponse.json({ success: false, message: 'No autorizado' }, { status: 403 });
    }

    const { id } = await params;
    
    // No permitir que el admin se elimine a sí mismo
    if (id === decoded.id) {
      return NextResponse.json({ 
        success: false, 
        message: 'No puedes eliminar tu propio usuario' 
      }, { status: 400 });
    }

    const usuario = await User.findById(id);
    if (!usuario) {
      return NextResponse.json({ success: false, message: 'Usuario no encontrado' }, { status: 404 });
    }

    // Soft delete - marcar como inactivo
    await User.findByIdAndUpdate(id, { activo: false });

    // Registrar en auditoría
    await LogAuditoria.create({
      usuario: decoded.id,
      accion: 'ELIMINAR_USUARIO',
      entidad: 'USUARIOS',
      entidadId: id,
      datosAnteriores: {
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        email: usuario.email,
        activo: usuario.activo
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Usuario eliminado exitosamente'
    });
    
  } catch {
    return NextResponse.json({ 
      success: false, 
      message: 'Error interno del servidor' 
    }, { status: 500 });
  }
}
