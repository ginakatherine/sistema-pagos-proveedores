// HU-016: Página de Calendario
'use client';

import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useCalendario } from '../../hooks';
import CalendarioVista from './components/CalendarioVista';
import FiltrosCalendario from './components/FiltrosCalendario';

export default function CalendarioPage() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const { eventos, loading, fetchEventos } = useCalendario();
  const [mesActual, setMesActual] = useState(new Date().getMonth() + 1);
  const [anioActual, setAnioActual] = useState(new Date().getFullYear());
  const [usuarios, setUsuarios] = useState([]);
  const [proveedores, setProveedores] = useState([]);
  const [filtros, setFiltros] = useState({});

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || !user)) {
      router.push('/login');
    }
  }, [user, isLoading, isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchEventos(mesActual, anioActual, filtros);
      cargarUsuariosYProveedores();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mesActual, anioActual, filtros, isAuthenticated]);

  const cargarUsuariosYProveedores = async () => {
    try {
      const token = localStorage.getItem('token');
      const [usersRes, provsRes] = await Promise.all([
        fetch('/api/auth/usuarios', {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch('/api/proveedores', {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      const usersData = await usersRes.json();
      const provsData = await provsRes.json();

      if (usersData.success) setUsuarios(usersData.data);
      if (provsData.success) setProveedores(provsData.data);
    } catch (error) {
      console.error('Error al cargar datos:', error);
    }
  };

  const handleCambiarMes = (mes: number, anio: number) => {
    setMesActual(mes);
    setAnioActual(anio);
  };

  const handleFiltrar = (nuevosFiltros: Record<string, unknown>) => {
    setFiltros(nuevosFiltros);
  };

  const handleExportarPDF = async () => {
    if (!eventos || eventos.length === 0) return;

    try {
      const { default: jsPDF } = await import('jspdf');
      const doc = new jsPDF('l', 'mm', 'a4');

      const pageWidth = doc.internal.pageSize.getWidth();
      let yPos = 15;

      // Título
      doc.setFontSize(16);
      doc.setTextColor(67, 56, 202);
      doc.text('Calendario de Solicitudes', pageWidth / 2, yPos, { align: 'center' });
      
      yPos += 8;
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      const nombresMeses = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
      doc.text(`${nombresMeses[mesActual - 1]} ${anioActual}`, pageWidth / 2, yPos, { align: 'center' });
      
      yPos += 12;

      // Días de la semana
      const diasSemana = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
      const colWidth = 40;
      const startX = 10;
      
      doc.setFontSize(9);
      doc.setTextColor(0, 0, 0);
      diasSemana.forEach((dia, idx) => {
        doc.text(dia, startX + (idx * colWidth) + 2, yPos);
      });
      
      yPos += 5;

      // Días del mes
      const primerDia = new Date(anioActual, mesActual - 1, 1).getDay();
      const diasEnMes = new Date(anioActual, mesActual, 0).getDate();
      
      let diaActual = 1;
      const rowHeight = 25;

      for (let semana = 0; semana < 6 && diaActual <= diasEnMes; semana++) {
        for (let dia = 0; dia < 7; dia++) {
          const x = startX + (dia * colWidth);
          const y = yPos;
          
          // Dibujar celda
          doc.setDrawColor(200, 200, 200);
          doc.rect(x, y, colWidth, rowHeight);
          
          if (semana === 0 && dia < primerDia) {
            continue;
          }
          
          if (diaActual > diasEnMes) break;
          
          // Número del día
          doc.setFontSize(8);
          doc.setTextColor(0, 0, 0);
          doc.text(diaActual.toString(), x + 2, y + 5);
          
          // Eventos del día
          const eventosDia = eventos.filter(e => {
            const fecha = new Date(e.fecha);
            return fecha.getDate() === diaActual && 
                   fecha.getMonth() === mesActual - 1 && 
                   fecha.getFullYear() === anioActual;
          });
          
          let eventoY = y + 10;
          eventosDia.slice(0, 4).forEach(evento => {
            doc.setFontSize(7);
            const proveedor = evento.solicitud.proveedor && 
                            typeof evento.solicitud.proveedor === 'object' 
                            ? evento.solicitud.proveedor.nombre 
                            : '';
            const texto = proveedor.substring(0, 20);
            doc.text(texto, x + 2, eventoY);
            eventoY += 3.5;
          });
          
          if (eventosDia.length > 4) {
            doc.setFontSize(6);
            doc.setTextColor(100, 100, 100);
            doc.text(`+${eventosDia.length - 4} más`, x + 2, eventoY);
          }
          
          diaActual++;
        }
        yPos += rowHeight;
      }

      doc.save(`calendario-${nombresMeses[mesActual - 1]}-${anioActual}.pdf`);
    } catch (error) {
      console.error('Error al exportar PDF:', error);
    }
  };

  if (isLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
          <p className="mt-4 text-gray-600">Cargando calendario...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) return null;

  return (
    <DashboardLayout>
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Calendario de Solicitudes</h1>
          <p className="text-gray-600 mt-2">
            Vista general de todas las solicitudes por fecha
          </p>
        </div>

        <FiltrosCalendario
          usuarios={usuarios}
          proveedores={proveedores}
          onFiltrar={handleFiltrar}
          onExportarPDF={handleExportarPDF}
        />

        <CalendarioVista
          eventos={eventos}
          mes={mesActual}
          anio={anioActual}
          onCambiarMes={handleCambiarMes}
        />
      </div>
    </DashboardLayout>
  );
}
