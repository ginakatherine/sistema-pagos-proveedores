// HU-011: Modelo de Notificaciones del Sistema
import mongoose, { Schema, Document } from 'mongoose';

export interface INotificacion extends Document {
  usuario: mongoose.Types.ObjectId;
  tipo: string;
  titulo: string;
  mensaje: string;
  leida: boolean;
  accion?: {
    tipo: string;
    url: string;
  };
  relacionadoCon?: {
    entidad: string;
    entidadId: mongoose.Types.ObjectId;
  };
  fechaCreacion: Date;
}

const NotificacionSchema = new Schema({
  usuario: { 
    type: Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  tipo: { 
    type: String, 
    required: true,
    enum: ['solicitud', 'aprobacion', 'rechazo', 'pago', 'sistema', 'documento']
  },
  titulo: { 
    type: String, 
    required: true 
  },
  mensaje: { 
    type: String, 
    required: true 
  },
  leida: { 
    type: Boolean, 
    default: false 
  },
  accion: {
    tipo: String,
    url: String
  },
  relacionadoCon: {
    entidad: String,
    entidadId: Schema.Types.ObjectId
  },
  fechaCreacion: { 
    type: Date, 
    default: Date.now 
  }
});

export default mongoose.models.Notificacion || mongoose.model<INotificacion>('Notificacion', NotificacionSchema);
