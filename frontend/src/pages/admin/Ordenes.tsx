import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { AdminHelpDisclosure } from '../../components/admin/AdminHelpDisclosure';

const ESTADOS = [
  { id: 1, label: 'Pendiente pago' }, { id: 2, label: 'Pagada' },
  { id: 3, label: 'En proceso' }, { id: 4, label: 'Enviada' },
  { id: 5, label: 'Entregada' }, { id: 6, label: 'Cancelada' },
];

function formatMetodoPago(metodo: string | null | undefined) {
  if (!metodo) return 'No especificado';

  const labels: Record<string, string> = {
    tarjeta: 'Tarjeta',
    yape: 'Yape',
    plin: 'Plin',
    transferencia: 'Transferencia',
    contraentrega: 'Contra entrega',
  };

  return labels[metodo.toLowerCase()] ?? metodo.charAt(0).toUpperCase() + metodo.slice(1);
}

type OrdenListado = {
  id: number;
  codigo: string;
  total: number | string;
  subtotal: number | string;
  impuestos: number | string;
  metodo_pago?: string | null;
  fecha_orden: string;
  estado_id: number;
  estado?: { nombre: string } | null;
  cliente?: {
    usuario?: {
      nombre?: string | null;
      apellido?: string | null;
      email?: string | null;
    } | null;
  } | null;
};

type OrdenDetalle = OrdenListado & {
  cliente?: {
    usuario?: {
      nombre?: string | null;
      apellido?: string | null;
      email?: string | null;
      telefono?: string | null;
    } | null;
  } | null;
  direccion_envio?: {
    nombre_completo?: string | null;
    direccion_linea1?: string | null;
    direccion_linea2?: string | null;
    ciudad?: string | null;
    departamento?: string | null;
    codigo_postal?: string | null;
    telefono?: string | null;
  } | null;
  metodo_envio?: {
    nombre?: string | null;
    precio?: number | string | null;
  } | null;
  items: Array<{
    id: number;
    cantidad: number;
    precio_unitario: number | string;
    producto?: {
      nombre?: string | null;
      sku?: string | null;
    } | null;
  }>;
  historial_estados: Array<{
    id: number;
    comentario?: string | null;
    created_at: string;
    estado?: { nombre?: string | null } | null;
    usuario?: {
      nombre?: string | null;
      apellido?: string | null;
      email?: string | null;
    } | null;
  }>;
};

export function Ordenes() {
  const qc = useQueryClient();
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const { data, isLoading } = useQuery<OrdenListado[]>({
    queryKey: ['ordenes'],
    queryFn: () => api.get('/ordenes').then(r => r.data.data),
  });

  const { data: selectedOrder, isLoading: isLoadingDetail } = useQuery<OrdenDetalle>({
    queryKey: ['orden-detalle-admin', selectedOrderId],
    queryFn: () => api.get(`/ordenes/${selectedOrderId}`).then(r => r.data.data),
    enabled: selectedOrderId !== null,
  });

  const cambiarEstadoMutation = useMutation({
    mutationFn: ({ id, estado_id }: { id: number; estado_id: number }) =>
      api.patch(`/ordenes/${id}/estado`, { estado_id }),
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: ['ordenes'] });
      qc.invalidateQueries({ queryKey: ['orden-detalle-admin', variables.id] });
      toast.success('Estado actualizado');
    },
    onError: (error: unknown) => {
      const message = typeof error === 'object' && error !== null && 'response' in error
        ? ((error as { response?: { data?: { message?: string } } }).response?.data?.message || 'No se pudo actualizar el estado')
        : 'No se pudo actualizar el estado';
      toast.error(message);
    },
  });

  const descargarPdfOrden = async () => {
    if (!selectedOrderId) return;
    setDownloadingPdf(true);
    try {
      const response = await api.get(`/reportes/ordenes/${selectedOrderId}`, { responseType: 'blob' });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      const codigo = selectedOrder?.codigo || `orden-${selectedOrderId}`;
      link.href = url;
      link.download = `${codigo}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('PDF de la orden descargado');
    } catch (error: unknown) {
      const message = typeof error === 'object' && error !== null && 'response' in error
        ? ((error as { response?: { data?: { message?: string } } }).response?.data?.message || 'No se pudo descargar el PDF')
        : 'No se pudo descargar el PDF';
      toast.error(message);
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Órdenes</h1>

      <AdminHelpDisclosure title="Qué puedes revisar aquí">
        Consulta el estado actual de cada pedido, abre su detalle y cambia el flujo solo mientras la orden no esté entregada ni cancelada.
      </AdminHelpDisclosure>

      <div className="card overflow-x-auto bg-white">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 border-b border-gray-200">
            <tr>{['Código', 'Cliente', 'Total', 'Estado', 'Fecha', 'Acciones', 'Cambiar Estado'].map(h => <th key={h} className="px-4 py-3 text-left font-semibold text-gray-700">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {isLoading ? <tr><td colSpan={7} className="text-center py-8 text-gray-500">Cargando...</td></tr> :
              data?.map((o) => (
                <tr key={o.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-mono text-gray-900">{o.codigo}</td>
                  <td className="px-4 py-3 text-gray-900">{o.cliente?.usuario?.nombre} {o.cliente?.usuario?.apellido}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">S/ {Number(o.total).toFixed(2)}</td>
                  <td className="px-4 py-3"><span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">{o.estado?.nombre}</span></td>
                  <td className="px-4 py-3 text-gray-700">{new Date(o.fecha_orden).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => setSelectedOrderId(o.id)} className="text-blue-600 hover:text-blue-800 font-medium text-xs">Ver detalle</button>
                  </td>
                  <td className="px-4 py-3">
                    <select className="border border-gray-300 rounded px-2 py-1 text-xs bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60" value={o.estado_id} disabled={cambiarEstadoMutation.isPending || [5, 6].includes(o.estado_id)} onChange={e => cambiarEstadoMutation.mutate({ id: o.id, estado_id: Number(e.target.value) })}>
                      {ESTADOS.map(e => <option key={e.id} value={e.id}>{e.label}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {selectedOrderId ? (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6 space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Detalle de orden</h2>
                <p className="text-sm text-gray-500 mt-1">Revisa información completa del pedido y su trazabilidad.</p>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={descargarPdfOrden} disabled={downloadingPdf} className="btn-secondary text-xs">
                  {downloadingPdf ? 'Descargando PDF...' : 'Descargar PDF'}
                </button>
                <button type="button" onClick={() => setSelectedOrderId(null)} className="text-sm text-gray-500 hover:text-gray-700">Cerrar</button>
              </div>
            </div>

            {isLoadingDetail || !selectedOrder ? (
              <div className="text-center py-10 text-gray-500">Cargando detalle...</div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="card bg-white border border-gray-100">
                    <p className="text-xs uppercase text-gray-500 font-medium">Código</p>
                    <p className="text-lg font-semibold text-gray-900 mt-2">{selectedOrder.codigo}</p>
                  </div>
                  <div className="card bg-white border border-gray-100">
                    <p className="text-xs uppercase text-gray-500 font-medium">Estado</p>
                    <p className="text-lg font-semibold text-gray-900 mt-2">{selectedOrder.estado?.nombre}</p>
                  </div>
                  <div className="card bg-white border border-gray-100">
                    <p className="text-xs uppercase text-gray-500 font-medium">Método de pago</p>
                    <p className="text-lg font-semibold text-gray-900 mt-2">{formatMetodoPago(selectedOrder.metodo_pago)}</p>
                  </div>
                  <div className="card bg-white border border-gray-100">
                    <p className="text-xs uppercase text-gray-500 font-medium">Fecha</p>
                    <p className="text-lg font-semibold text-gray-900 mt-2">{new Date(selectedOrder.fecha_orden).toLocaleString()}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="card bg-white border border-gray-100 space-y-2">
                    <h3 className="text-lg font-semibold text-gray-900">Cliente</h3>
                    <p className="text-sm text-gray-700">{selectedOrder.cliente?.usuario?.nombre} {selectedOrder.cliente?.usuario?.apellido}</p>
                    <p className="text-sm text-gray-600">{selectedOrder.cliente?.usuario?.email || 'Sin email'}</p>
                    <p className="text-sm text-gray-600">{selectedOrder.cliente?.usuario?.telefono || 'Sin teléfono'}</p>
                  </div>

                  <div className="card bg-white border border-gray-100 space-y-2">
                    <h3 className="text-lg font-semibold text-gray-900">Envío</h3>
                    <p className="text-sm text-gray-700">{selectedOrder.direccion_envio?.nombre_completo || 'Sin nombre'}</p>
                    <p className="text-sm text-gray-600">{selectedOrder.direccion_envio?.direccion_linea1 || 'Sin dirección'}{selectedOrder.direccion_envio?.direccion_linea2 ? `, ${selectedOrder.direccion_envio.direccion_linea2}` : ''}</p>
                    <p className="text-sm text-gray-600">{[selectedOrder.direccion_envio?.ciudad, selectedOrder.direccion_envio?.departamento, selectedOrder.direccion_envio?.codigo_postal].filter(Boolean).join(', ') || 'Sin ubicación'}</p>
                    <p className="text-sm text-gray-600">Teléfono: {selectedOrder.direccion_envio?.telefono || 'No especificado'}</p>
                    <p className="text-sm text-gray-600">Método de envío: {selectedOrder.metodo_envio?.nombre || 'No especificado'}</p>
                  </div>
                </div>

                <div className="card bg-white border border-gray-100">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Productos</h3>
                  <div className="space-y-3">
                    {selectedOrder.items.map((item) => (
                      <div key={item.id} className="flex items-start justify-between gap-4 border border-gray-100 rounded-lg p-4">
                        <div>
                          <p className="font-medium text-gray-900">{item.producto?.nombre || 'Producto'}</p>
                          <p className="text-sm text-gray-500">SKU: {item.producto?.sku || 'N/A'}</p>
                          <p className="text-sm text-gray-600 mt-1">Cantidad: {item.cantidad}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm text-gray-600">Unitario: S/ {Number(item.precio_unitario).toFixed(2)}</p>
                          <p className="font-semibold text-gray-900 mt-1">S/ {(Number(item.precio_unitario) * item.cantidad).toFixed(2)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="card bg-white border border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Historial de estados</h3>
                    <div className="space-y-3">
                      {selectedOrder.historial_estados.map((evento) => (
                        <div key={evento.id} className="border border-gray-100 rounded-lg p-4">
                          <p className="font-medium text-gray-900">{evento.estado?.nombre || 'Estado'}</p>
                          <p className="text-sm text-gray-500 mt-1">{new Date(evento.created_at).toLocaleString()}</p>
                          <p className="text-sm text-gray-600 mt-1">{evento.usuario ? `${evento.usuario.nombre || ''} ${evento.usuario.apellido || ''}`.trim() || evento.usuario.email || 'Sistema' : 'Sistema'}</p>
                          <p className="text-sm text-gray-600 mt-1">{evento.comentario || 'Sin comentario'}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="card bg-white border border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Resumen</h3>
                    <div className="space-y-3 text-sm">
                      <div className="flex items-center justify-between text-gray-600">
                        <span>Subtotal</span>
                        <span>S/ {Number(selectedOrder.subtotal).toFixed(2)}</span>
                      </div>
                      <div className="flex items-center justify-between text-gray-600">
                        <span>Impuestos</span>
                        <span>S/ {Number(selectedOrder.impuestos).toFixed(2)}</span>
                      </div>
                      <div className="flex items-center justify-between text-lg font-semibold text-gray-900 pt-3 border-t border-gray-200">
                        <span>Total</span>
                        <span>S/ {Number(selectedOrder.total).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
