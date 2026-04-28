import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { AdminHelpDisclosure } from '../../components/admin/AdminHelpDisclosure';
import { normalizeDisplayText } from '../../utils/text';

type Opcion = {
  id: number;
  nombre: string;
};

type ProductoForm = {
  sku: string;
  nombre: string;
  descripcion_corta: string;
  categoria_id: string;
  marca_nombre: string;
  precio_costo: string;
  precio_venta: string;
  stock_minimo: string;
  stock_inicial: string;
};

type ProductoListado = {
  id: number;
  sku: string;
  nombre: string;
  descripcion_corta?: string | null;
  categoria_id: number;
  marca_id?: number | null;
  marca?: { nombre: string } | null;
  precio_costo: string | number;
  precio_venta: string | number;
  stock_minimo: string | number;
  categoria?: { nombre: string } | null;
  stock?: { stock_fisico: number; stock_reservado?: number } | null;
  imagenes?: Array<{ url: string; principal?: boolean }>;
};

type ProductosResponse = {
  data: ProductoListado[];
  pages: number;
};

type ProductoFieldConfig = {
  name: keyof ProductoForm;
  label: string;
  type?: string;
  disabled?: boolean;
};

function getEstadoStock(stockDisponible: number, stockMinimo: number) {
  if (stockDisponible <= 0) {
    return { label: 'Sin stock', className: 'bg-red-100 text-red-700' };
  }

  if (stockDisponible <= stockMinimo) {
    return { label: 'Stock bajo', className: 'bg-yellow-100 text-yellow-700' };
  }

  return { label: 'Stock OK', className: 'bg-green-100 text-green-700' };
}

export function Productos() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<ProductoListado | null>(null);
  const [form, setForm] = useState<ProductoForm>({ sku: '', nombre: '', descripcion_corta: '', categoria_id: '', marca_nombre: '', precio_costo: '', precio_venta: '', stock_minimo: '', stock_inicial: '' });

  const { data, isLoading } = useQuery<ProductosResponse>({
    queryKey: ['productos', page, search],
    queryFn: () => api.get('/productos', { params: { page, limit: 10, search } }).then(r => r.data),
  });

  const { data: optionsData } = useQuery({
    queryKey: ['producto-options'],
    queryFn: () => api.get('/productos/options').then(r => r.data.data),
  });

  const categorias: Opcion[] = optionsData?.categorias || [];
  const marcas: Opcion[] = optionsData?.marcas || [];

  const createMutation = useMutation({
    mutationFn: (payload: Record<string, number | string | undefined>) => editing ? api.put(`/productos/${editing.id}`, payload) : api.post('/productos', payload),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['productos'] }); toast.success(editing ? 'Actualizado' : 'Creado'); setShowForm(false); setEditing(null); resetForm(); },
    onError: () => toast.error('Error al guardar'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/productos/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['productos'] }); toast.success('Eliminado'); },
  });

  const resetForm = () => setForm({ sku: '', nombre: '', descripcion_corta: '', categoria_id: '', marca_nombre: '', precio_costo: '', precio_venta: '', stock_minimo: '', stock_inicial: '' });

  const updateField = <K extends keyof ProductoForm>(name: K, value: ProductoForm[K]) => {
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleEdit = (p: ProductoListado) => {
    setEditing(p);
    setForm({ sku: p.sku, nombre: p.nombre, descripcion_corta: p.descripcion_corta || '', categoria_id: String(p.categoria_id), marca_nombre: p.marca?.nombre || '', precio_costo: String(p.precio_costo), precio_venta: String(p.precio_venta), stock_minimo: String(p.stock_minimo), stock_inicial: '' });
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({ ...form, categoria_id: Number(form.categoria_id), marca_nombre: form.marca_nombre.trim() || undefined, precio_costo: Number(form.precio_costo), precio_venta: Number(form.precio_venta), stock_minimo: Number(form.stock_minimo), stock_inicial: Number(form.stock_inicial) });
  };

  const fieldConfigs: ProductoFieldConfig[] = [
    { name: 'sku', label: 'SKU', disabled: !!editing },
    { name: 'nombre', label: 'Nombre' },
    { name: 'descripcion_corta', label: 'Descripción' },
    { name: 'precio_costo', label: 'Precio Costo', type: 'number' },
    { name: 'precio_venta', label: 'Precio Venta', type: 'number' },
    { name: 'stock_minimo', label: 'Stock Mínimo', type: 'number' },
    { name: 'stock_inicial', label: 'Stock Inicial', type: 'number' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Productos</h1>
        </div>
        <button onClick={() => { resetForm(); setEditing(null); setShowForm(true); }} className="btn-primary">+ Nuevo Producto</button>
      </div>

      <AdminHelpDisclosure title="Qué puedes gestionar aquí">
        Administra el catálogo, precios y stock mínimo de cada producto. El estado mostrado considera el stock disponible y no solo el stock físico.
      </AdminHelpDisclosure>

      <input type="text" placeholder="Buscar..." value={search} onChange={e => setSearch(e.target.value)} className="input-field max-w-sm" />

      <div className="card overflow-x-auto bg-white">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 border-b border-gray-200">
            <tr>{['Imagen', 'SKU', 'Nombre', 'Categoría', 'Precio Venta', 'Físico', 'Reservado', 'Disponible', 'Mínimo', 'Estado', 'Acciones'].map(h => <th key={h} className="px-4 py-3 text-left font-semibold text-gray-700">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {isLoading ? <tr><td colSpan={11} className="text-center py-8 text-gray-500">Cargando...</td></tr> :
              data?.data?.map((p) => (
                (() => {
                  const stockFisico = p.stock?.stock_fisico ?? 0;
                  const stockReservado = p.stock?.stock_reservado ?? 0;
                  const stockDisponible = stockFisico - stockReservado;
                  const stockMinimo = Number(p.stock_minimo || 0);
                  const estado = getEstadoStock(stockDisponible, stockMinimo);
                  const imagenPrincipal = p.imagenes?.find((img) => img.principal)?.url || p.imagenes?.[0]?.url;

                  return (
                    <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="w-12 h-12 rounded-md border border-gray-200 bg-gray-50 overflow-hidden">
                          {imagenPrincipal ? (
                            <img src={imagenPrincipal} alt={normalizeDisplayText(p.nombre)} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-400">Sin imagen</div>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-gray-900">{p.sku}</td>
                      <td className="px-4 py-3 text-gray-900">{normalizeDisplayText(p.nombre)}</td>
                      <td className="px-4 py-3 text-gray-700">{normalizeDisplayText(p.categoria?.nombre) || '-'}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">S/ {p.precio_venta}</td>
                      <td className="px-4 py-3 text-gray-700">{stockFisico}</td>
                      <td className="px-4 py-3 text-gray-700">{stockReservado}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">{stockDisponible}</td>
                      <td className="px-4 py-3 text-gray-700">{stockMinimo}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${estado.className}`}>
                          {estado.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 space-x-2">
                        <button onClick={() => handleEdit(p)} className="text-blue-600 hover:text-blue-800 font-medium text-xs">Editar</button>
                        <button onClick={() => { if (confirm('¿Eliminar?')) deleteMutation.mutate(p.id); }} className="text-red-600 hover:text-red-800 font-medium text-xs">Eliminar</button>
                      </td>
                    </tr>
                  );
                })()
              ))}
          </tbody>
        </table>
        <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-200">
          <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="btn-secondary text-sm">Anterior</button>
          <span className="text-sm text-gray-600">Página {page} de {data?.pages || 1}</span>
          <button disabled={page >= (data?.pages || 1)} onClick={() => setPage(p => p + 1)} className="btn-secondary text-sm">Siguiente</button>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-xl font-bold mb-4 text-gray-900">{editing ? 'Editar Producto' : 'Nuevo Producto'}</h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
              {fieldConfigs.map(({ name, label, type = 'text', disabled = false }) => (
                <div key={name}>
                  <label className="block text-sm font-medium mb-1 text-gray-700">{label}</label>
                  <input type={type} value={form[name]} onChange={e => updateField(name, e.target.value)} className="input-field" disabled={disabled} />
                </div>
              ))}
              <div>
                <label className="block text-sm font-medium mb-1 text-gray-700">Categoría</label>
                <select value={form.categoria_id} onChange={e => updateField('categoria_id', e.target.value)} className="input-field" required>
                  <option value="">Selecciona una categoría</option>
                  {categorias.map(categoria => (
                    <option key={categoria.id} value={categoria.id}>{normalizeDisplayText(categoria.nombre)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-gray-700">Marca</label>
                <input type="text" value={form.marca_nombre} onChange={e => updateField('marca_nombre', e.target.value)} className="input-field" list="marcas-sugeridas" placeholder="Escribe una marca o déjalo vacío" />
                <datalist id="marcas-sugeridas">
                  {marcas.map(marca => (
                    <option key={marca.id} value={marca.nombre} />
                  ))}
                </datalist>
              </div>
              <div className="col-span-2 flex justify-end space-x-2 pt-4 border-t border-gray-200">
                <button type="button" onClick={() => { setShowForm(false); setEditing(null); }} className="btn-secondary">Cancelar</button>
                <button type="submit" className="btn-primary">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
