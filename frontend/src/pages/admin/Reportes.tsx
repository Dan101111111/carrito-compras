import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { FaFilePdf, FaChartBar, FaWarehouse, FaUsers } from 'react-icons/fa';
import api from '../../services/api';
import { AdminHelpDisclosure } from '../../components/admin/AdminHelpDisclosure';

async function downloadPDF(endpoint: string, filename: string, params?: Record<string, string>) {
  const res = await api.get(endpoint, { responseType: 'blob', params });
  const blob = new Blob([res.data as BlobPart], { type: 'application/pdf' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
}

type VentasParams = { fecha_inicio: string; fecha_fin: string };

function formatLocalDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function today() {
  return formatLocalDate(new Date());
}

function monthAgo() {
  const d = new Date();
  d.setDate(d.getDate() - 30);
  return formatLocalDate(d);
}

export function Reportes() {
  const [ventas, setVentas] = useState<VentasParams>({ fecha_inicio: monthAgo(), fecha_fin: today() });

  const ventasMutation = useMutation({
    mutationFn: () => downloadPDF('/reportes/ventas', `reporte-ventas-${Date.now()}.pdf`, {
      fecha_inicio: ventas.fecha_inicio,
      fecha_fin: ventas.fecha_fin,
    }),
    onSuccess: () => toast.success('Reporte de ventas descargado'),
    onError: () => toast.error('Error al generar el reporte'),
  });

  const inventarioMutation = useMutation({
    mutationFn: () => downloadPDF('/reportes/inventario', `reporte-inventario-${Date.now()}.pdf`),
    onSuccess: () => toast.success('Reporte de inventario descargado'),
    onError: () => toast.error('Error al generar el reporte'),
  });

  const clientesMutation = useMutation({
    mutationFn: () => downloadPDF('/reportes/clientes', `reporte-clientes-${Date.now()}.pdf`),
    onSuccess: () => toast.success('Reporte de clientes descargado'),
    onError: () => toast.error('Error al generar el reporte'),
  });

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Reportes PDF</h1>
        <p className="text-sm text-gray-500 mt-1">Genera y descarga reportes del sistema en formato PDF.</p>
      </div>

      <AdminHelpDisclosure title="Qué puedes generar aquí">
        Descarga reportes resumidos para ventas, inventario y clientes. El reporte de ventas usa el rango de fechas que selecciones antes de exportar.
      </AdminHelpDisclosure>

      <div className="grid grid-cols-1 md:grid-cols-1 gap-6">

        <div className="card bg-white border border-gray-200 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 rounded-lg text-blue-600 text-xl">
              <FaChartBar />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Reporte de Ventas</h2>
              <p className="text-sm text-gray-500">Órdenes, totales y clientes en el período seleccionado.</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Fecha inicio</label>
              <input
                type="date"
                value={ventas.fecha_inicio}
                max={ventas.fecha_fin}
                onChange={e => setVentas(v => ({ ...v, fecha_inicio: e.target.value }))}
                className="input-field text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Fecha fin</label>
              <input
                type="date"
                value={ventas.fecha_fin}
                min={ventas.fecha_inicio}
                max={today()}
                onChange={e => setVentas(v => ({ ...v, fecha_fin: e.target.value }))}
                className="input-field text-sm"
              />
            </div>
          </div>

          <button
            onClick={() => ventasMutation.mutate()}
            disabled={ventasMutation.isPending}
            className="btn-primary flex items-center gap-2 w-full justify-center"
          >
            <FaFilePdf />
            {ventasMutation.isPending ? 'Generando...' : 'Descargar Reporte de Ventas'}
          </button>
        </div>

        <div className="card bg-white border border-gray-200 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-100 rounded-lg text-green-600 text-xl">
              <FaWarehouse />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Reporte de Inventario</h2>
              <p className="text-sm text-gray-500">Stock actual de todos los productos activos con alertas de bajo stock.</p>
            </div>
          </div>
          <button
            onClick={() => inventarioMutation.mutate()}
            disabled={inventarioMutation.isPending}
            className="btn-primary flex items-center gap-2 w-full justify-center"
          >
            <FaFilePdf />
            {inventarioMutation.isPending ? 'Generando...' : 'Descargar Reporte de Inventario'}
          </button>
        </div>

        <div className="card bg-white border border-gray-200 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-100 rounded-lg text-purple-600 text-xl">
              <FaUsers />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Reporte de Clientes</h2>
              <p className="text-sm text-gray-500">Listado de clientes ordenado por total gastado con resumen de ingresos.</p>
            </div>
          </div>
          <button
            onClick={() => clientesMutation.mutate()}
            disabled={clientesMutation.isPending}
            className="btn-primary flex items-center gap-2 w-full justify-center"
          >
            <FaFilePdf />
            {clientesMutation.isPending ? 'Generando...' : 'Descargar Reporte de Clientes'}
          </button>
        </div>
      </div>
    </div>
  );
}
