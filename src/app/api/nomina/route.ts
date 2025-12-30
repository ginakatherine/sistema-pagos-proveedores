// HU-012, HU-013: API para gestión de nómina
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../lib/dbConnect';
import { Nomina, Empleado } from '../../../models';
import { getUserFromRequest } from '../../../utils/auth';

// HU-012: Calcular nómina automáticamente
interface DatosNomina {
  sueldoBase: number;
  horasExtras: {
    cantidad: number;
    valorHora: number;
  };
  bonificaciones: number;
  descuentos: {
    iess: number;
    impuestoRenta: number;
    prestamos: number;
    otros: number;
  };
}

function calcularNomina(datos: DatosNomina) {
  const { sueldoBase, horasExtras, bonificaciones, descuentos } = datos;
  
  // HU-012: Cálculo de ingresos
  const horasExtrasTotal = (horasExtras.cantidad || 0) * (horasExtras.valorHora || 0);
  const totalIngresos = sueldoBase + horasExtrasTotal + (bonificaciones || 0);
  
  // HU-012: Cálculo de descuentos
  const totalDescuentos = (descuentos.iess || 0) + 
                         (descuentos.impuestoRenta || 0) + 
                         (descuentos.prestamos || 0) + 
                         (descuentos.otros || 0);
  
  const sueldoNeto = totalIngresos - totalDescuentos;
  
  return {
    totalIngresos,
    totalDescuentos,
    sueldoNeto: Math.max(0, sueldoNeto) // No puede ser negativo
  };
}

// HU-012: Crear/actualizar nómina
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    // HU-012: Verificar permisos de administrador para gestionar nómina
    const user = await getUserFromRequest(request);
    if (!user || user.rol !== 0) {
      return NextResponse.json(
        { success: false, message: 'Acceso denegado' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { empleadoId, periodo, sueldoBase, horasExtras, bonificaciones, descuentos, observaciones } = body;

    // HU-012: Verificar que el empleado existe
    const empleado = await Empleado.findById(empleadoId);
    if (!empleado) {
      return NextResponse.json(
        { success: false, message: 'Empleado no encontrado' },
        { status: 404 }
      );
    }

    // HU-012: Verificar duplicidad de nómina por periodo
    const nominaExistente = await Nomina.findOne({
      empleado: empleadoId,
      'periodo.mes': periodo.mes,
      'periodo.anio': periodo.anio
    });

    if (nominaExistente) {
      return NextResponse.json(
        { success: false, message: 'Ya existe una nómina para este empleado en el periodo indicado' },
        { status: 400 }
      );
    }

    // HU-012: Realizar cálculos automáticos
    const calculos = calcularNomina({
      sueldoBase,
      horasExtras,
      bonificaciones,
      descuentos
    });

    // Crear nueva nómina
    const nuevaNomina = new Nomina({
      empleado: empleadoId,
      periodo,
      sueldoBase,
      horasExtras,
      bonificaciones,
      descuentos,
      calculos,
      observaciones
    });

    await nuevaNomina.save();

    // Poblar datos del empleado
    await nuevaNomina.populate('empleado', 'nombres apellidos cedula cargo');

    // Notificación
    const { crearNotificacion } = await import('../../../utils/notificaciones');
    await crearNotificacion({
      usuario: user._id?.toString() || '',
      tipo: 'sistema',
      titulo: 'Nómina procesada',
      mensaje: `Nómina de ${periodo.mes}/${periodo.anio} procesada`,
      url: '/nomina'
    });

    return NextResponse.json({
      success: true,
      message: 'Nómina procesada correctamente',
      data: nuevaNomina
    });

  } catch {
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

// HU-013: Consultar historial de nóminas
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    // HU-013: Verificar autenticación para consulta de historial
    const user = await getUserFromRequest(request);
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Token inválido' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const mes = searchParams.get('mes');
    const anio = searchParams.get('anio');
    const empleadoId = searchParams.get('empleadoId');
    const exportData = searchParams.get('export');

    // HU-013: Verificar permisos para exportación
    if (exportData === 'true' && user.rol !== 0) {
      return NextResponse.json(
        { success: false, message: 'No tienes permisos para exportar datos' },
        { status: 403 }
      );
    }

    const filtro: Record<string, unknown> = {};

    // HU-013: Permitir filtrado por periodo
    if (mes && anio) {
      filtro['periodo.mes'] = parseInt(mes);
      filtro['periodo.anio'] = parseInt(anio);
    }

    if (empleadoId) {
      filtro.empleado = empleadoId;
    }

    // HU-013: Mostrar historial completo
    const nominas = await Nomina.find(filtro)
      .populate('empleado', 'nombres apellidos cedula cargo departamento')
      .sort({ 'periodo.anio': -1, 'periodo.mes': -1, createdAt: -1 });

    // HU-013: Manejar exportación a CSV
    if (exportData === 'true') {
      const csvHeader = 'Empleado,Cédula,Cargo,Departamento,Período,Sueldo Base,Total Ingresos,Total Descuentos,Sueldo Neto,Fecha Creación\n';
      const csvRows = nominas.map((nomina) => {
        const empleado = nomina.empleado;
        const periodo = `${nomina.periodo.mes}/${nomina.periodo.anio}`;
        const fechaCreacion = new Date(nomina.createdAt).toLocaleDateString();
        
        return [
          `"${empleado.nombres} ${empleado.apellidos}"`,
          empleado.cedula,
          `"${empleado.cargo}"`,
          `"${empleado.departamento}"`,
          periodo,
          nomina.sueldoBase,
          nomina.calculos.totalIngresos,
          nomina.calculos.totalDescuentos,
          nomina.calculos.sueldoNeto,
          fechaCreacion
        ].join(',');
      });
      
      const csvContent = csvHeader + csvRows.join('\n');
      
      return new NextResponse(csvContent, {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="nominas_${anio || 'todos'}.csv"`
        }
      });
    }

    return NextResponse.json({
      success: true,
      data: nominas
    });

  } catch (error) {
    console.error('Error al consultar nóminas:', error);
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
