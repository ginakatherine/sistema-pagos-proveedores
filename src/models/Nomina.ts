// HU-012, HU-013: Modelo de Nómina para gestión de pagos
import { Schema, model, models } from 'mongoose';

const NominaSchema = new Schema({
  // HU-012: Referencia al empleado para cálculos de nómina
  empleado: {
    type: Schema.Types.ObjectId,
    ref: 'Empleado',
    required: [true, 'El empleado es obligatorio']
  },
  // HU-012: Periodo de la nómina (mes/año)
  periodo: {
    mes: {
      type: Number,
      required: [true, 'El mes es obligatorio'],
      min: 1,
      max: 12
    },
    anio: {
      type: Number,
      required: [true, 'El año es obligatorio'],
      min: 2020
    }
  },
  // HU-012: Sueldo base del empleado para cálculo de nómina
  sueldoBase: {
    type: Number,
    required: [true, 'El sueldo base es obligatorio'],
    min: 0
  },
  // HU-012: Horas extras trabajadas y su valor
  horasExtras: {
    cantidad: {
      type: Number,
      default: 0,
      min: 0
    },
    valorHora: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  // HU-012: Bonificaciones adicionales
  bonificaciones: {
    type: Number,
    default: 0,
    min: 0
  },
  // HU-012: Descuentos aplicados a la nómina
  descuentos: {
    // HU-012: Descuento del IESS (9.45% del sueldo)
    // HU-012: Descuento del IESS (9.45% del sueldo)
    iess: {
      type: Number,
      default: 0,
      min: 0
    },
    // HU-012: Descuento de impuesto a la renta
    impuestoRenta: {
      type: Number,
      default: 0,
      min: 0
    },
    // HU-012: Descuento por préstamos
    prestamos: {
      type: Number,
      default: 0,
      min: 0
    },
    // HU-012: Otros descuentos
    // HU-012: Otros descuentos
    otros: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  // HU-012: Cálculos automáticos de la nómina
  calculos: {
    totalIngresos: {
      type: Number,
      required: true
    },
    totalDescuentos: {
      type: Number,
      required: true
    },
    sueldoNeto: {
      type: Number,
      required: true
    }
  },
  // HU-012, HU-013: Observaciones sobre la nómina
  observaciones: {
    type: String,
    maxlength: [500, 'Las observaciones no pueden exceder 500 caracteres']
  }
}, {
  timestamps: true
});

// HU-013: Índice único para evitar duplicados por empleado/período
NominaSchema.index({ 
  empleado: 1, 
  'periodo.mes': 1, 
  'periodo.anio': 1 
}, { unique: true });

export const Nomina = models.Nomina || model('Nomina', NominaSchema);
