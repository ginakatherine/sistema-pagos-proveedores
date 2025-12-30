// API para operaciones específicas de empleados (GET, PUT, DELETE por ID)
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../../lib/dbConnect';
import { Empleado } from '../../../../models';
import { getUserFromRequest } from '../../../../utils/auth';

// GET - Obtener un empleado específico por ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;

    // Buscar el empleado por ID
    const empleado = await Empleado.findById(id);

    if (!empleado) {
      return NextResponse.json(
        { success: false, message: 'Empleado no encontrado' },
        { status: 404 }
      );
    }

    // Transformar el empleado para que coincida con la interfaz esperada
    const empleadoTransformado = {
      _id: empleado._id,
      nombre: `${empleado.nombres} ${empleado.apellidos}`,
      cedula: empleado.cedula,
      cargo: empleado.cargo,
      departamento: empleado.departamento,
      salario: empleado.sueldoBase,
      fechaIngreso: empleado.fechaIngreso,
      estado: empleado.activo ? 'Activo' : 'Inactivo',
      email: empleado.email,
      telefono: empleado.telefono,
      // Mantener los campos originales también para compatibilidad
      nombres: empleado.nombres,
      apellidos: empleado.apellidos,
      sueldoBase: empleado.sueldoBase,
      activo: empleado.activo,
      tipoContrato: empleado.tipoContrato
    };

    return NextResponse.json({
      success: true,
      data: empleadoTransformado
    });

  } catch (error) {
    console.error('Error al obtener empleado:', error);
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

// PUT - Actualizar un empleado existente
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    // Verificar autenticación y permisos de administrador
    const user = await getUserFromRequest(request);
    
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Token inválido' },
        { status: 401 }
      );
    }

    if (user.rol !== 0) {
      return NextResponse.json(
        { success: false, message: 'No tienes permisos para editar empleados' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const { cedula, nombres, apellidos, email, telefono, fechaIngreso, cargo, departamento, sueldoBase, tipoContrato, activo } = body;

    // Validaciones básicas
    if (!nombres || !apellidos || !cedula || !email || !cargo || !departamento || !sueldoBase) {
      return NextResponse.json(
        { success: false, message: 'Todos los campos obligatorios deben ser completados' },
        { status: 400 }
      );
    }

    // Verificar si existe otro empleado con la misma cédula (excluyendo el actual)
    const empleadoExistente = await Empleado.findOne({ 
      cedula: cedula,
      _id: { $ne: id }
    });

    if (empleadoExistente) {
      return NextResponse.json(
        { success: false, message: 'Ya existe un empleado con esa cédula' },
        { status: 400 }
      );
    }

    // Actualizar el empleado
    const empleadoActualizado = await Empleado.findByIdAndUpdate(
      id,
      {
        cedula: cedula.trim(),
        nombres: nombres.trim(),
        apellidos: apellidos.trim(),
        email: email.trim().toLowerCase(),
        telefono: telefono?.trim() || undefined,
        fechaIngreso: new Date(fechaIngreso),
        cargo: cargo.trim(),
        departamento: departamento.trim(),
        sueldoBase: Number(sueldoBase),
        tipoContrato: tipoContrato || 'indefinido',
        activo: Boolean(activo)
      },
      { new: true, runValidators: true }
    );

    if (!empleadoActualizado) {
      return NextResponse.json(
        { success: false, message: 'Empleado no encontrado' },
        { status: 404 }
      );
    }

    // Transformar para la respuesta
    const empleadoTransformado = {
      _id: empleadoActualizado._id,
      nombre: `${empleadoActualizado.nombres} ${empleadoActualizado.apellidos}`,
      cedula: empleadoActualizado.cedula,
      cargo: empleadoActualizado.cargo,
      departamento: empleadoActualizado.departamento,
      salario: empleadoActualizado.sueldoBase,
      fechaIngreso: empleadoActualizado.fechaIngreso,
      estado: empleadoActualizado.activo ? 'Activo' : 'Inactivo',
      email: empleadoActualizado.email,
      telefono: empleadoActualizado.telefono,
      nombres: empleadoActualizado.nombres,
      apellidos: empleadoActualizado.apellidos,
      sueldoBase: empleadoActualizado.sueldoBase,
      activo: empleadoActualizado.activo,
      tipoContrato: empleadoActualizado.tipoContrato
    };

    console.log(`Empleado actualizado: ${empleadoActualizado.nombres} ${empleadoActualizado.apellidos} por usuario ${user.email}`);

    return NextResponse.json({
      success: true,
      message: 'Empleado actualizado exitosamente',
      data: empleadoTransformado
    });

  } catch (error) {
    console.error('Error al actualizar empleado:', error);
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

// DELETE - Eliminar (desactivar) un empleado
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    // Verificar autenticación y permisos de administrador
    const user = await getUserFromRequest(request);
    
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Token inválido' },
        { status: 401 }
      );
    }

    if (user.rol !== 0) {
      return NextResponse.json(
        { success: false, message: 'No tienes permisos para eliminar empleados' },
        { status: 403 }
      );
    }

    const { id } = await params;

    // Verificar si el empleado existe
    const empleado = await Empleado.findById(id);

    if (!empleado) {
      return NextResponse.json(
        { success: false, message: 'Empleado no encontrado' },
        { status: 404 }
      );
    }

    // En lugar de eliminar, desactivamos el empleado (soft delete)
    await Empleado.findByIdAndUpdate(
      id,
      { 
        activo: false
      },
      { new: true }
    );

    console.log(`Empleado desactivado: ${empleado.nombres} ${empleado.apellidos} por usuario ${user.email}`);

    return NextResponse.json({
      success: true,
      message: 'Empleado desactivado exitosamente'
    });

  } catch (error) {
    console.error('Error al desactivar empleado:', error);
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}