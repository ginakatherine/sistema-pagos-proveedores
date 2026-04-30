// HU-010: Página de reportes estadísticos del sistema con exportación - Sprint 4
'use client';

import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useReportes, useToast } from '../../hooks';
import FiltrosFechas from './components/FiltrosFechas';
import EstadisticasGenerales from './components/EstadisticasGenerales';
import GraficoEstados from './components/GraficoEstados';
import Toast from '../../components/ui/Toast';
import { UserRole } from '../../types';

export default function ReportesPage() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const { estadisticas, loading, error } = useReportes(fechaInicio, fechaFin);
  const { isVisible, message, showToast, hideToast } = useToast();

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated || !user) {
        router.push('/login');
        return;
      }
      
      // Solo administradores pueden ver reportes
      if (user.rol !== UserRole.ADMIN) {
        showToast('No tienes permisos para acceder a esta página');
        router.push('/dashboard');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, isLoading, isAuthenticated, router]);

  const handleFiltrosChange = (inicio: string, fin: string) => {
    setFechaInicio(inicio);
    setFechaFin(fin);
  };

  const descargarPDFPorEstado = async (estado: string) => {
    try {
      const params = new URLSearchParams({ estado });
      if (fechaInicio) params.append('fechaInicio', fechaInicio);
      if (fechaFin) params.append('fechaFin', fechaFin);

      const token = localStorage.getItem('token');
      const response = await fetch(`/api/reportes/por-estado?${params.toString()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const { solicitudes } = await response.json();

      const { default: jsPDF } = await import('jspdf');
      const doc = new jsPDF();
      let y = 20;

      doc.setFontSize(16);
      doc.setTextColor(67, 56, 202);
      doc.text(`Reporte Detallado: ${estado.toUpperCase()}`, 105, y, { align: 'center' });
      
      y += 8;
      doc.setFontSize(9);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generado: ${new Date().toLocaleString('es-MX')}`, 105, y, { align: 'center' });
      
      y += 10;
      doc.setFontSize(11);
      doc.setTextColor(0, 0, 0);
      doc.text(`Total: ${solicitudes.length} solicitudes`, 20, y);
      const montoTotal = solicitudes.reduce((sum: number, s: { monto: number }) => sum + s.monto, 0);
      doc.text(`Monto Total: $${montoTotal.toLocaleString('es-MX', {minimumFractionDigits: 2})}`, 120, y);
      
      y += 10;
      doc.setDrawColor(200, 200, 200);
      doc.line(20, y, 190, y);
      y += 8;

      solicitudes.forEach((sol: { numeroSolicitud: string; proveedor?: { nombre?: string; rfc?: string }; monto: number; fechaSolicitud: string; descripcion?: string }, index: number) => {
        if (y > 270) {
          doc.addPage();
          y = 20;
        }

        doc.setFontSize(10);
        doc.setTextColor(67, 56, 202);
        doc.text(`${index + 1}. ${sol.numeroSolicitud}`, 20, y);
        
        y += 6;
        doc.setFontSize(9);
        doc.setTextColor(0, 0, 0);
        doc.text(`Proveedor: ${sol.proveedor?.nombre || 'N/A'}`, 25, y);
        
        y += 5;
        doc.text(`RFC: ${sol.proveedor?.rfc || 'N/A'}`, 25, y);
        
        y += 5;
        doc.text(`Monto: $${sol.monto.toLocaleString('es-MX', {minimumFractionDigits: 2})}`, 25, y);
        
        y += 5;
        doc.text(`Fecha: ${new Date(sol.fechaSolicitud).toLocaleDateString('es-MX')}`, 25, y);
        
        y += 5;
        const desc = sol.descripcion || 'Sin descripción';
        const maxWidth = 160;
        const lines = doc.splitTextToSize(desc, maxWidth);
        doc.text(`Descripción: ${lines[0]}`, 25, y);
        if (lines.length > 1) {
          y += 5;
          doc.text(lines.slice(1), 25, y);
          y += (lines.length - 2) * 5;
        }
        
        y += 8;
        doc.setDrawColor(220, 220, 220);
        doc.line(25, y, 190, y);
        y += 6;
      });

      doc.save(`reporte_${estado}_${Date.now()}.pdf`);
      showToast(`PDF de ${estado} descargado con ${solicitudes.length} solicitudes`);
    } catch {
      showToast('Error al generar PDF');
    }
  };

  const exportarPDF = async () => {
    if (!estadisticas) return;

    try {
      // Importar jsPDF dinámicamente
      const { default: jsPDF } = await import('jspdf');
      const doc = new jsPDF();

      // Configuración
      const pageWidth = doc.internal.pageSize.getWidth();
      let yPos = 20;

      // Título
      doc.setFontSize(18);
      doc.setTextColor(67, 56, 202); // Indigo
      doc.text('Reportes Estadísticos del Sistema', pageWidth / 2, yPos, { align: 'center' });
      
      yPos += 10;
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generado: ${new Date().toLocaleDateString('es-MX')}`, pageWidth / 2, yPos, { align: 'center' });
      
      yPos += 15;

      // Periodo
      doc.setFontSize(12);
      doc.setTextColor(0, 0, 0);
      doc.text('Periodo Consultado:', 20, yPos);
      yPos += 7;
      doc.setFontSize(10);
      doc.text(`Inicio: ${estadisticas.periodo.fechaInicio}`, 20, yPos);
      yPos += 5;
      doc.text(`Fin: ${estadisticas.periodo.fechaFin}`, 20, yPos);
      yPos += 15;

      // Estadísticas Generales
      doc.setFontSize(14);
      doc.setTextColor(67, 56, 202);
      doc.text('Estadísticas Generales', 20, yPos);
      yPos += 10;

      doc.setFontSize(11);
      doc.setTextColor(0, 0, 0);
      doc.text(`Total de Solicitudes: ${estadisticas.totalSolicitudes}`, 20, yPos);
      yPos += 7;
      doc.text(`Proveedores Activos: ${estadisticas.totalProveedores}`, 20, yPos);
      yPos += 7;
      doc.text(`Total de Empleados: ${estadisticas.totalEmpleados}`, 20, yPos);
      yPos += 15;

      // Solicitudes por Estado
      doc.setFontSize(14);
      doc.setTextColor(67, 56, 202);
      doc.text('Solicitudes por Estado', 20, yPos);
      yPos += 10;

      // Tabla de estados
      doc.setFontSize(10);
      estadisticas.solicitudesPorEstado.forEach((item) => {
        const porcentaje = estadisticas.totalSolicitudes > 0 
          ? ((item.total / estadisticas.totalSolicitudes) * 100).toFixed(1) 
          : 0;

        doc.setTextColor(0, 0, 0);
        doc.text(`${item._id}:`, 25, yPos);
        doc.text(`${item.total} solicitudes (${porcentaje}%)`, 80, yPos);
        doc.text(`Monto: $${item.montoTotal.toLocaleString('es-MX')}`, 140, yPos);
        yPos += 7;
      });

      // Descargar
      doc.save(`reportes_estadisticas_${new Date().toISOString().split('T')[0]}.pdf`);
      showToast('Reporte PDF descargado exitosamente');
    } catch (error) {
      showToast('Error al generar PDF');
      console.error(error);
    }
  };

  const exportarCSV = () => {
    if (!estadisticas) return;

    // Crear CSV con los datos
    const headers = ['Estado', 'Total Solicitudes', 'Monto Total'];
    const rows = estadisticas.solicitudesPorEstado.map(item => [
      item._id,
      item.total,
      item.montoTotal
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    // Descargar archivo
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reportes_estadisticas_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);

    showToast('Reporte CSV descargado exitosamente');
  };

  if (isLoading || loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">Error al cargar estadísticas: {error}</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Encabezado */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Reportes Estadísticos</h1>
          <p className="mt-2 text-gray-600">
            Visualiza estadísticas del sistema y analiza tendencias de solicitudes
          </p>
        </div>

        {/* Filtros */}
        <FiltrosFechas onFiltrosChange={handleFiltrosChange} />

        {/* Estadísticas Generales */}
        {estadisticas && (
          <EstadisticasGenerales
            totalSolicitudes={estadisticas.totalSolicitudes}
            totalProveedores={estadisticas.totalProveedores}
            totalEmpleados={estadisticas.totalEmpleados}
          />
        )}

        {/* Gráfico de Estados */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {estadisticas && (
            <GraficoEstados 
              datos={estadisticas.solicitudesPorEstado} 
              onDescargarPDF={descargarPDFPorEstado}
            />
          )}

          {/* Información del periodo mejorada */}
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-6 rounded-xl shadow-lg border border-indigo-100">
            <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Información del Periodo
            </h3>
            <div className="space-y-4">
              <div className="bg-white rounded-lg p-4 shadow-sm border border-indigo-100">
                <dt className="text-sm font-semibold text-indigo-600 mb-1 flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Fecha Inicio
                </dt>
                <dd className="text-lg font-bold text-gray-800 ml-6">
                  {estadisticas?.periodo.fechaInicio || 'Sin filtro'}
                </dd>
              </div>
              <div className="bg-white rounded-lg p-4 shadow-sm border border-purple-100">
                <dt className="text-sm font-semibold text-purple-600 mb-1 flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Fecha Fin
                </dt>
                <dd className="text-lg font-bold text-gray-800 ml-6">
                  {estadisticas?.periodo.fechaFin || 'Sin filtro'}
                </dd>
              </div>
            </div>
          </div>
        </div>

        {/* Botones de exportación */}
        <div className="flex gap-4 justify-end">
          <button
            onClick={exportarPDF}
            className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Exportar PDF
          </button>
          <button
            onClick={exportarCSV}
            className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Exportar CSV
          </button>
        </div>

        <Toast message={message} isVisible={isVisible} onClose={hideToast} />
      </div>
    </DashboardLayout>
  );
}
