// HU-010: Componente filtros de fecha para reportes estadísticos - Sprint 4
'use client';

interface FiltrosFechasProps {
  onFiltrosChange: (fechaInicio: string, fechaFin: string) => void;
}

export default function FiltrosFechas({ onFiltrosChange }: FiltrosFechasProps) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const fechaInicio = formData.get('fechaInicio') as string;
    const fechaFin = formData.get('fechaFin') as string;
    
    onFiltrosChange(fechaInicio, fechaFin);
  };

  const limpiarFiltros = () => {
    const form = document.getElementById('form-filtros') as HTMLFormElement;
    form.reset();
    onFiltrosChange('', '');
  };

  return (
    <form id="form-filtros" onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md mb-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Filtrar por Periodo</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Fecha Inicio
          </label>
          <input
            type="date"
            name="fechaInicio"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Fecha Fin
          </label>
          <input
            type="date"
            name="fechaFin"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>

        <div className="flex items-end gap-2">
          <button
            type="submit"
            className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Aplicar
          </button>
          <button
            type="button"
            onClick={limpiarFiltros}
            className="flex-1 bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors"
          >
            Limpiar
          </button>
        </div>
      </div>
    </form>
  );
}
