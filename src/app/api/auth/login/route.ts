// HU-001: Login de Usuario - API de autenticación
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../../lib/dbConnect';
import { User } from '../../../../models';
import { verifyPassword, generateToken } from '../../../../utils/auth';
import { loginSchema } from '../../../../utils/validations';

export async function POST(request: NextRequest) {
  try {
    // HU-001 - Validar credenciales contra BD
    await dbConnect();

    const body = await request.json();

    // Validar datos de entrada
    await loginSchema.validate(body);

    const { nombreUsuario, email, password } = body;
    const loginEmail = email || nombreUsuario; // Aceptar ambos

    // Buscar usuario por email
    const user = await User.findOne({ 
      email: loginEmail.toLowerCase(), 
      activo: true 
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Credenciales inválidas' },
        { status: 401 }
      );
    }

    // Verificar contraseña
    const isValidPassword = await verifyPassword(password, user.password);

    if (!isValidPassword) {
      return NextResponse.json(
        { success: false, message: 'Credenciales inválidas' },
        { status: 401 }
      );
    }

    // Actualizar último acceso
    user.ultimoAcceso = new Date();
    await user.save();

    // Generar token JWT
    const token = generateToken(user);

    // Preparar respuesta del usuario (sin contraseña)
    const userResponse = {
      _id: user._id,
      nombre: user.nombre,
      email: user.email,
      rol: user.rol,
      activo: user.activo,
      fechaCreacion: user.createdAt,
      ultimoAcceso: user.ultimoAcceso,
    };

    return NextResponse.json({
      success: true,
      message: 'Login exitoso',
      token,
      user: userResponse,
    });

  } catch (error) {
    console.error('Error en login:', error);

    if (error instanceof Error && error.name === 'ValidationError') {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
