// HU-012: API para gestión de empleados
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../lib/dbConnect';
import { Empleado } from '../../../models';
import { getUserFromRequest } from '../../../utils/auth';

// HU-012: Registrar empleado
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
    const { cedula, nombres, apellidos, email, telefono, fechaIngreso, cargo, departamento, sueldoBase, tipoContrato } = body;

    // Verificar duplicidad de cédula
    const existingEmpleado = await Empleado.findOne({ cedula });
    if (existingEmpleado) {
      return NextResponse.json(
        { success: false, message: 'Ya existe un empleado con esta cédula' },
        { status: 400 }
      );
    }

    // Crear nuevo empleado
    const nuevoEmpleado = new Empleado({
      cedula,
      nombres,
      apellidos,
      email: email.toLowerCase(),
      telefono,
      fechaIngreso: new Date(fechaIngreso),
      cargo,
      departamento,
      sueldoBase,
      tipoContrato
    });

    await nuevoEmpleado.save();

    // Transformar para la respuesta
    const empleadoTransformado = {
      _id: nuevoEmpleado._id,
      nombre: `${nuevoEmpleado.nombres} ${nuevoEmpleado.apellidos}`,
      cedula: nuevoEmpleado.cedula,
      cargo: nuevoEmpleado.cargo,
      departamento: nuevoEmpleado.departamento,
      salario: nuevoEmpleado.sueldoBase,
      fechaIngreso: nuevoEmpleado.fechaIngreso,
      estado: nuevoEmpleado.activo ? 'Activo' : 'Inactivo',
      email: nuevoEmpleado.email,
      telefono: nuevoEmpleado.telefono,
      nombres: nuevoEmpleado.nombres,
      apellidos: nuevoEmpleado.apellidos,
      sueldoBase: nuevoEmpleado.sueldoBase,
      activo: nuevoEmpleado.activo,
      tipoContrato: nuevoEmpleado.tipoContrato
    };

    // Notificación
    const { crearNotificacion } = await import('../../../utils/notificaciones');
    await crearNotificacion({
      usuario: user._id?.toString() || '',
      tipo: 'sistema',
      titulo: 'Empleado registrado',
      mensaje: `Empleado ${nombres} ${apellidos} registrado`,
      url: '/empleados'
    });

    return NextResponse.json({
      success: true,
      message: 'Empleado registrado correctamente',
      data: empleadoTransformado
    });

  } catch (error) {
    console.error('Error al registrar empleado:', error);
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

// HU-012, HU-013: Obtener empleados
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
    const activo = searchParams.get('activo');
    const departamento = searchParams.get('departamento');

    const filtro: Record<string, unknown> = {};
    
    // Por defecto, obtener solo empleados activos para nómina
    if (activo !== null) {
      filtro.activo = activo === 'true';
    } else {
      filtro.activo = true; // Por defecto solo activos
    }
    
    if (departamento) {
      filtro.departamento = departamento;
    }

    const empleados = await Empleado.find(filtro)
      .sort({ apellidos: 1, nombres: 1 });

    // Transformar los datos para que coincidan con la interfaz esperada
    const empleadosTransformados = empleados.map(emp => ({
      _id: emp._id,
      nombre: `${emp.nombres} ${emp.apellidos}`,
      cedula: emp.cedula,
      cargo: emp.cargo,
      departamento: emp.departamento,
      salario: emp.sueldoBase,
      fechaIngreso: emp.fechaIngreso,
      estado: emp.activo ? 'Activo' : 'Inactivo',
      email: emp.email,
      telefono: emp.telefono,
      // Mantener los campos originales también para compatibilidad
      nombres: emp.nombres,
      apellidos: emp.apellidos,
      sueldoBase: emp.sueldoBase,
      activo: emp.activo,
      tipoContrato: emp.tipoContrato
    }));

    return NextResponse.json({
      success: true,
      data: empleadosTransformados
    });

  } catch (error) {
    console.error('💥 Error al obtener empleados:', error);
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
