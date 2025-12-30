// HU-016: Filtros Calendario
'use client';

interface FiltrosCalendarioProps {
  usuarios: Array<{ _id: string; nombre: string }>;
  proveedores: Array<{ _id: string; nombre: string }>;
  onFiltrar: (filtros: { usuario?: string; proveedor?: string }) => void;
  onExportarPDF: () => void;
}

export default function FiltrosCalendario({
  usuarios,
  proveedores,
  onFiltrar,
  onExportarPDF
}: FiltrosCalendarioProps) {
  const handleFiltrar = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    onFiltrar({
      usuario: formData.get('usuario')?.toString() || undefined,
      proveedor: formData.get('proveedor')?.toString() || undefined
    });
  };

  return (
    <div className="bg-white rounded-lg shadow p-4 mb-6">
      <form onSubmit={handleFiltrar} className="flex flex-wrap gap-4 items-end">
        <div className="flex-1 min-w-48">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Usuario
          </label>
          <select
            name="usuario"
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
          >
            <option value="">Todos</option>
            {usuarios.map(u => (
              <option key={u._id} value={u._id}>{u.nombre}</option>
            ))}
          </select>
        </div>

        <div className="flex-1 min-w-48">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Proveedor
          </label>
          <select
            name="proveedor"
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
          >
            <option value="">Todos</option>
            {proveedores.map(p => (
              <option key={p._id} value={p._id}>{p.nombre}</option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 hover:from-indigo-800 hover:via-indigo-700 hover:to-indigo-800 text-white px-4 py-2 rounded-lg shadow-lg transition-all duration-200"
        >
          Filtrar
        </button>

        <button
          type="button"
          onClick={onExportarPDF}
          className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 hover:from-indigo-800 hover:via-indigo-700 hover:to-indigo-800 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-lg transition-all duration-200"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" 
              d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" 
            />
          </svg>
          Exportar PDF
        </button>
      </form>

      <div className="flex gap-4 mt-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded" style={{ backgroundColor: '#FCD34D' }}></div>
          <span>Pendiente</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded" style={{ backgroundColor: '#34D399' }}></div>
          <span>Aprobado</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded" style={{ backgroundColor: '#F87171' }}></div>
          <span>Rechazado</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded" style={{ backgroundColor: '#60A5FA' }}></div>
          <span>Pagado</span>
        </div>
      </div>
    </div>
  );
}
