import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { AdminHelpDisclosure } from '../../components/admin/AdminHelpDisclosure';
import { normalizeDisplayText } from '../../utils/text';

type InventarioItem = {
  id: number;
  sku: string;
  nombre: string;
  stock_minimo: number;
  updated_at: string;
  categoria?: { nombre: string } | null;
  marca?: { nombre: string } | null;
  stock_fisico: number;
  stock_reservado: number;
  stock_disponible: number;
  estado_stock: 'sin_stock' | 'stock_bajo' | 'stock_ok';
  imagenes?: Array<{ url: string; principal?: boolean }>;
};

type InventarioResponse = {
  data: InventarioItem[];
  pages: number;
  summary: {
    totalProductos: number;
    unidadesFisicas: number;
    unidadesReservadas: number;
    unidadesDisponibles: number;
    stockBajo: number;
    sinStock: number;
  };
};

type AjusteForm = {
  cantidad: string;
  motivo: string;
};

type EstadoFiltro = 'todos' | 'sin_stock' | 'stock_bajo' | 'stock_ok';

type Movimiento = {
  id: number;
  tipo: string;
  cantidad: number;
  motivo?: string | null;
  created_at: string;
  usuario: string;
  producto: {
    id: number;
    sku: string;
    nombre: string;
  };
};

function getEstadoBadgeClass(estado: InventarioItem['estado_stock']) {
  if (estado === 'sin_stock') return 'bg-red-100 text-red-700';
  if (estado === 'stock_bajo') return 'bg-yellow-100 text-yellow-700';
  return 'bg-green-100 text-green-700';
}

function getEstadoLabel(estado: InventarioItem['estado_stock']) {
  if (estado === 'sin_stock') return 'Sin stock';
  if (estado === 'stock_bajo') return 'Stock bajo';
  return 'Stock OK';
}

function getMovimientoLabel(tipo: string) {
  if (tipo === 'AJUSTE_ENTRADA') return 'Entrada';
  if (tipo === 'AJUSTE_SALIDA') return 'Salida';
  if (tipo === 'reserva') return 'Reserva';
  if (tipo === 'liberacion') return 'Liberación de reserva';
  if (tipo === 'salida') return 'Salida por venta';
  return tipo;
}

export function Inventario() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [estado, setEstado] = useState<EstadoFiltro>('todos');
  const [selectedItem, setSelectedItem] = useState<InventarioItem | null>(null);
  const [form, setForm] = useState<AjusteForm>({ cantidad: '', motivo: '' });

  const { data, isLoading } = useQuery<InventarioResponse>({
    queryKey: ['inventario', page, search, estado],
    queryFn: () => api.get('/inventario', { params: { page, limit: 10, search, estado } }).then((r) => r.data),
  });

  const { data: movimientos } = useQuery<Movimiento[]>({
    queryKey: ['inventario-movimientos'],
    queryFn: () => api.get('/inventario/movimientos', { params: { limit: 8 } }).then((r) => r.data.data),
  });

  const ajusteMutation = useMutation({
    mutationFn: ({ productoId, payload }: { productoId: number; payload: { cantidad: number; motivo?: string } }) =>
      api.patch(`/inventario/${productoId}/ajuste`, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['inventario'] });
      qc.invalidateQueries({ queryKey: ['inventario-movimientos'] });
      toast.success('Stock ajustado');
      setSelectedItem(null);
      setForm({ cantidad: '', motivo: '' });
    },
    onError: () => toast.error('No se pudo ajustar el stock'),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    ajusteMutation.mutate({
      productoId: selectedItem.id,
      payload: {
        cantidad: Number(form.cantidad),
        motivo: form.motivo.trim() || undefined,
      },
    });
  };

  const summary = data?.summary;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Inventario</h1>
          <p className="text-sm text-gray-600 mt-1">Controla el stock físico, reservado y disponible de tus productos.</p>
        </div>
      </div>

      <AdminHelpDisclosure title="Cómo leer este módulo">
        El stock disponible se calcula como stock físico menos stock reservado. Usa este panel para revisar alertas y hacer ajustes manuales cuando sea necesario.
      </AdminHelpDisclosure>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Productos', value: summary?.totalProductos ?? 0, color: 'border-blue-500', description: 'Cantidad de productos activos con registro de inventario.' },
          { label: 'Unidades Físicas', value: summary?.unidadesFisicas ?? 0, color: 'border-indigo-500', description: 'Suma del stock físico existente antes de descontar reservas.' },
          { label: 'Reservadas', value: summary?.unidadesReservadas ?? 0, color: 'border-purple-500', description: 'Unidades comprometidas en órdenes aún no cerradas.' },
          { label: 'Disponibles', value: summary?.unidadesDisponibles ?? 0, color: 'border-green-500', description: 'Unidades realmente disponibles para venta.' },
          { label: 'Stock Bajo', value: summary?.stockBajo ?? 0, color: 'border-yellow-500', description: 'Productos cuyo disponible está cerca o por debajo del mínimo.' },
          { label: 'Sin Stock', value: summary?.sinStock ?? 0, color: 'border-red-500', description: 'Productos sin unidades disponibles para vender.' },
        ].map((card) => (
          <div key={card.label} className={`card relative border-l-4 ${card.color} bg-white pr-12`}>
            <AdminHelpDisclosure title={card.label} variant="floating" summaryLabel="Info" className="absolute right-3 top-3">
              {card.description}
            </AdminHelpDisclosure>
            <p className="text-xs text-gray-600 uppercase font-medium">{card.label}</p>
            <p className="text-2xl font-bold mt-1 text-gray-900">{card.value}</p>
          </div>
        ))}
      </div>

      <input
        type="text"
        placeholder="Buscar por SKU, producto, categoría o marca..."
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
        className="input-field max-w-md"
      />

      <div className="flex flex-wrap gap-2">
        {[
          { value: 'todos', label: 'Todos' },
          { value: 'stock_ok', label: 'Stock OK' },
          { value: 'stock_bajo', label: 'Stock bajo' },
          { value: 'sin_stock', label: 'Sin stock' },
        ].map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => {
              setEstado(option.value as EstadoFiltro);
              setPage(1);
            }}
            className={`px-3 py-2 rounded-lg text-sm font-medium border transition-colors ${estado === option.value ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-200 hover:border-blue-300'}`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="card overflow-x-auto bg-white">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 border-b border-gray-200">
            <tr>
              {['Imagen', 'SKU', 'Producto', 'Categoria', 'Marca', 'Fisico', 'Reservado', 'Disponible', 'Minimo', 'Estado', 'Actualizado', 'Acciones'].map((h) => (
                <th key={h} className="px-4 py-3 text-left font-semibold text-gray-700">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {isLoading ? (
              <tr>
                <td colSpan={12} className="text-center py-8 text-gray-500">Cargando inventario...</td>
              </tr>
            ) : (
              data?.data?.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="w-12 h-12 rounded-md border border-gray-200 bg-gray-50 overflow-hidden">
                      {(item.imagenes?.find((img) => img.principal)?.url || item.imagenes?.[0]?.url) ? (
                        <img
                          src={item.imagenes?.find((img) => img.principal)?.url || item.imagenes?.[0]?.url}
                          alt={normalizeDisplayText(item.nombre)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-400">Sin imagen</div>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-gray-900">{item.sku}</td>
                  <td className="px-4 py-3 text-gray-900">{normalizeDisplayText(item.nombre)}</td>
                  <td className="px-4 py-3 text-gray-700">{normalizeDisplayText(item.categoria?.nombre) || '-'}</td>
                  <td className="px-4 py-3 text-gray-700">{normalizeDisplayText(item.marca?.nombre) || '-'}</td>
                  <td className="px-4 py-3 text-gray-900">{item.stock_fisico}</td>
                  <td className="px-4 py-3 text-gray-700">{item.stock_reservado}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">{item.stock_disponible}</td>
                  <td className="px-4 py-3 text-gray-700">{item.stock_minimo}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getEstadoBadgeClass(item.estado_stock)}`}>
                      {getEstadoLabel(item.estado_stock)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-700">{new Date(item.updated_at).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => {
                        setSelectedItem(item);
                        setForm({ cantidad: '', motivo: '' });
                      }}
                      className="text-blue-600 hover:text-blue-800 font-medium text-xs"
                    >
                      Ajustar
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-200">
          <button disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="btn-secondary text-sm">Anterior</button>
          <span className="text-sm text-gray-600">Página {page} de {data?.pages || 1}</span>
          <button disabled={page >= (data?.pages || 1)} onClick={() => setPage((p) => p + 1)} className="btn-secondary text-sm">Siguiente</button>
        </div>
      </div>

      <div className="card bg-white">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Movimientos recientes</h2>
            <p className="text-sm text-gray-600">Últimos ajustes realizados en el inventario.</p>
          </div>
        </div>

        <div className="space-y-3">
          {movimientos?.length ? movimientos.map((movimiento) => (
            <div key={movimiento.id} className="flex items-start justify-between gap-4 border border-gray-100 rounded-lg p-4">
              <div>
                <p className="font-medium text-gray-900">{movimiento.producto.nombre} <span className="text-gray-500 font-normal">({movimiento.producto.sku})</span></p>
                <p className="text-sm text-gray-600 mt-1">{getMovimientoLabel(movimiento.tipo)} de {movimiento.cantidad} unidad(es)</p>
                <p className="text-sm text-gray-500 mt-1">{movimiento.motivo || 'Sin motivo especificado'}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-sm font-medium text-gray-700">{movimiento.usuario}</p>
                <p className="text-xs text-gray-500 mt-1">{new Date(movimiento.created_at).toLocaleString()}</p>
              </div>
            </div>
          )) : <p className="text-sm text-gray-500">Aún no hay movimientos registrados.</p>}
        </div>
      </div>

      {selectedItem ? (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6">
            <h2 className="text-xl font-bold text-gray-900">Ajustar stock</h2>
            <p className="text-sm text-gray-600 mt-1">{selectedItem.nombre} ({selectedItem.sku})</p>
            <p className="text-sm text-gray-600 mt-1">Stock actual: {selectedItem.stock_fisico} | Reservado: {selectedItem.stock_reservado}</p>

            <form onSubmit={handleSubmit} className="space-y-4 mt-6">
              <div>
                <label className="block text-sm font-medium mb-1 text-gray-700">Cantidad de ajuste</label>
                <input
                  type="number"
                  value={form.cantidad}
                  onChange={(e) => setForm((prev) => ({ ...prev, cantidad: e.target.value }))}
                  className="input-field"
                  placeholder="Usa positivos para entrada y negativos para salida"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-gray-700">Motivo</label>
                <input
                  type="text"
                  value={form.motivo}
                  onChange={(e) => setForm((prev) => ({ ...prev, motivo: e.target.value }))}
                  className="input-field"
                  placeholder="Ej. ajuste por conteo físico"
                />
              </div>
              <div className="flex justify-end space-x-2 pt-4 border-t border-gray-200">
                <button type="button" onClick={() => setSelectedItem(null)} className="btn-secondary">Cancelar</button>
                <button type="submit" className="btn-primary" disabled={ajusteMutation.isPending}>Guardar ajuste</button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
