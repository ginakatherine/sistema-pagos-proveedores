// HU-012: Configuración de departamentos y sueldos fijos para empleados
export interface DepartamentoConfig {
  nombre: string;
  sueldoBase: number;
  descripcion: string;
  cargos: string[];
}

// Departamentos de Inmoconstrucciones Cia. Ltda. con sueldos establecidos
export const DEPARTAMENTOS_CONFIG: DepartamentoConfig[] = [
  // Administrativos
  {
    nombre: 'Administración',
    sueldoBase: 1200,
    descripcion: 'Gestión administrativa y dirección general',
    cargos: ['Gerente General', 'Director Administrativo', 'Asistente Administrativo', 'Secretaria Ejecutiva']
  },
  {
    nombre: 'Contabilidad',
    sueldoBase: 1000,
    descripcion: 'Gestión financiera y contable',
    cargos: ['Contador General', 'Analista Contable', 'Auxiliar Contable', 'Tesorero']
  },
  {
    nombre: 'Recursos Humanos',
    sueldoBase: 950,
    descripcion: 'Gestión de personal y nómina',
    cargos: ['Jefe de RRHH', 'Analista de RRHH', 'Especialista en Nómina', 'Asistente de RRHH']
  },
  {
    nombre: 'Compras',
    sueldoBase: 900,
    descripcion: 'Gestión de proveedores y adquisiciones',
    cargos: ['Jefe de Compras', 'Comprador Senior', 'Analista de Compras', 'Asistente de Compras']
  },

  // Operativos
  {
    nombre: 'Ingeniería',
    sueldoBase: 1400,
    descripcion: 'Supervisión e ingeniería de proyectos',
    cargos: ['Ingeniero Jefe', 'Ingeniero Civil', 'Ingeniero Residente', 'Supervisor de Obra']
  },
  {
    nombre: 'Construcción',
    sueldoBase: 600,
    descripcion: 'Personal de obra y construcción',
    cargos: ['Maestro de Obra', 'Oficial Albañil', 'Operario', 'Fierrero', 'Carpintero', 'Plomero', 'Electricista']
  },
  {
    nombre: 'Arquitectura',
    sueldoBase: 1300,
    descripcion: 'Diseño y planificación arquitectónica',
    cargos: ['Arquitecto Principal', 'Arquitecto de Proyectos', 'Diseñador', 'Dibujante Técnico']
  },
  {
    nombre: 'Topografía',
    sueldoBase: 850,
    descripcion: 'Levantamientos topográficos y mediciones',
    cargos: ['Topógrafo Principal', 'Técnico en Topografía', 'Cadenero', 'Operador GPS']
  },

  // Soporte
  {
    nombre: 'Logística',
    sueldoBase: 750,
    descripcion: 'Coordinación de materiales y transporte',
    cargos: ['Coordinador de Logística', 'Despachador', 'Almacenista', 'Conductor']
  },
  {
    nombre: 'Mantenimiento',
    sueldoBase: 800,
    descripcion: 'Mantenimiento de equipos y maquinaria',
    cargos: ['Jefe de Mantenimiento', 'Técnico Mecánico', 'Operador de Maquinaria', 'Soldador']
  },
  {
    nombre: 'Seguridad Industrial',
    sueldoBase: 700,
    descripcion: 'Control de riesgos laborales y seguridad',
    cargos: ['Supervisor de Seguridad', 'Técnico en Seguridad', 'Inspector', 'Prevencionista']
  },
  {
    nombre: 'Ventas',
    sueldoBase: 1100,
    descripcion: 'Comercialización y ventas de proyectos',
    cargos: ['Gerente de Ventas', 'Ejecutivo de Ventas', 'Asesor Comercial', 'Promotor']
  }
];

// Función para obtener el sueldo base de un departamento
export const getSueldoBasePorDepartamento = (departamento: string): number => {
  const config = DEPARTAMENTOS_CONFIG.find(dept => dept.nombre === departamento);
  return config ? config.sueldoBase : 0;
};

// Función para obtener la lista de departamentos disponibles
export const getDepartamentosDisponibles = (): string[] => {
  return DEPARTAMENTOS_CONFIG.map(dept => dept.nombre);
};

// Función para obtener información completa de un departamento
export const getInfoDepartamento = (departamento: string): DepartamentoConfig | null => {
  return DEPARTAMENTOS_CONFIG.find(dept => dept.nombre === departamento) || null;
};

// Función para obtener los cargos disponibles por departamento
export const getCargosPorDepartamento = (departamento: string): string[] => {
  const config = DEPARTAMENTOS_CONFIG.find(dept => dept.nombre === departamento);
  return config ? config.cargos : [];
};

// Función para obtener todos los cargos disponibles
export const getTodosLosCargos = (): string[] => {
  const todosCargos = DEPARTAMENTOS_CONFIG.flatMap(dept => dept.cargos);
  return [...new Set(todosCargos)].sort(); // Eliminar duplicados y ordenar
};