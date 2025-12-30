// Utilidad para crear notificaciones
import { Notificacion } from '../models';

export async function crearNotificacion(data: {
  usuario: string;
  tipo: string;
  titulo: string;
  mensaje: string;
  url?: string;
}) {
  try {
    await new Notificacion({
      usuario: data.usuario,
      tipo: data.tipo,
      titulo: data.titulo,
      mensaje: data.mensaje,
      leida: false,
      accion: data.url ? { tipo: 'navegar', url: data.url } : undefined,
      fechaCreacion: new Date()
    }).save();
  } catch (error) {
    console.error('Error notificación:', error);
  }
}
