import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import { useCartStore } from '../../stores/cartStore';
import toast from 'react-hot-toast';
import { normalizeDisplayText } from '../../utils/text';

type CatalogoProducto = {
  id: number;
  sku: string;
  nombre: string;
  precio_venta: number | string;
  categoria?: {
    id: number;
    nombre: string;
  } | null;
  imagenes?: Array<{
    url: string;
    principal?: boolean;
  }>;
  stock?: {
    stock_fisico?: number;
    stock_reservado?: number;
  };
};

type CatalogoResponse = {
  data: CatalogoProducto[];
  pages: number;
  total: number;
};

type ProductoOptions = {
  categorias: Array<{ id: number; nombre: string }>;
};

export function Catalogo() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [categoriaId, setCategoriaId] = useState('');
  const [sort, setSort] = useState('recientes');
  const [minPrecio, setMinPrecio] = useState('');
  const [maxPrecio, setMaxPrecio] = useState('');
  const [soloDisponibles, setSoloDisponibles] = useState(false);
  const addItem = useCartStore(s => s.addItem);

  const { data, isLoading } = useQuery<CatalogoResponse>({
    queryKey: ['catalogo', page, search, categoriaId, sort, minPrecio, maxPrecio],
    queryFn: () => api.get('/productos', {
      params: {
        page,
        limit: 12,
        search,
        categoria_id: categoriaId || undefined,
        sort,
        min_precio: minPrecio || undefined,
        max_precio: maxPrecio || undefined,
      },
    }).then(r => r.data),
  });

  const { data: options } = useQuery<ProductoOptions>({
    queryKey: ['catalogo-options'],
    queryFn: () => api.get('/productos/options').then(r => r.data.data),
  });

  const productos = useMemo(() => {
    const items = data?.data ?? [];
    if (!soloDisponibles) return items;
    return items.filter((p) => {
      const stockFisico = p.stock?.stock_fisico ?? 0;
      const stockReservado = p.stock?.stock_reservado ?? 0;
      return stockFisico - stockReservado > 0;
    });
  }, [data?.data, soloDisponibles]);

  const resetFiltros = () => {
    setSearch('');
    setCategoriaId('');
    setSort('recientes');
    setMinPrecio('');
    setMaxPrecio('');
    setSoloDisponibles(false);
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <div className="space-y-4">
        <div className="flex flex-col items-center gap-3">
          <h1 className="text-3xl font-bold text-center">Catálogo</h1>
          <p className="text-sm text-gray-500 text-center">Filtra por categoría, precio, orden y disponibilidad.</p>
        </div>

        <div className="card bg-white grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3">
          <input
            type="text"
            placeholder="Buscar producto..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="input-field lg:col-span-2"
          />

          <select value={categoriaId} onChange={(e) => { setCategoriaId(e.target.value); setPage(1); }} className="input-field">
            <option value="">Todas las categorías</option>
            {options?.categorias?.map((categoria) => (
              <option key={categoria.id} value={categoria.id}>{normalizeDisplayText(categoria.nombre)}</option>
            ))}
          </select>

          <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} className="input-field">
            <option value="recientes">Más recientes</option>
            <option value="nombre_asc">Nombre: A-Z</option>
            <option value="nombre_desc">Nombre: Z-A</option>
            <option value="precio_asc">Precio: menor a mayor</option>
            <option value="precio_desc">Precio: mayor a menor</option>
          </select>

          <input
            type="number"
            min="0"
            placeholder="Precio mín."
            value={minPrecio}
            onChange={(e) => { setMinPrecio(e.target.value); setPage(1); }}
            className="input-field"
          />

          <input
            type="number"
            min="0"
            placeholder="Precio máx."
            value={maxPrecio}
            onChange={(e) => { setMaxPrecio(e.target.value); setPage(1); }}
            className="input-field"
          />

          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={soloDisponibles}
              onChange={(e) => setSoloDisponibles(e.target.checked)}
            />
            Solo disponibles
          </label>

          <button type="button" onClick={resetFiltros} className="btn-secondary text-sm">
            Limpiar filtros
          </button>
        </div>
      </div>

      {isLoading ? <p>Cargando...</p> : (
        <>
          <div className="flex items-center justify-between text-sm text-gray-500">
            <span>{productos.length} producto(s) visibles</span>
            <span>Total encontrados: {data?.total ?? 0}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {productos.map((p: CatalogoProducto) => {
              const stockFisico = p.stock?.stock_fisico ?? 0;
              const stockReservado = p.stock?.stock_reservado ?? 0;
              const stockDisponible = stockFisico - stockReservado;
              const imagenPrincipal = p.imagenes?.find((img) => img.principal)?.url || p.imagenes?.[0]?.url;

              return (
                <div key={p.id} className="card hover:shadow-md transition-shadow">
                  <div className="h-40 bg-gray-100 rounded mb-3 overflow-hidden flex items-center justify-center">
                    {p.imagenes?.[0]?.url ? (
                      <img
                        src={p.imagenes[0].url}
                        alt={p.nombre}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-gray-400 text-sm">Sin imagen</span>
                    )}
                  </div>

                  <p className="font-semibold text-sm">{normalizeDisplayText(p.nombre)}</p>
                  <p className="text-xs text-gray-500 mt-1">{normalizeDisplayText(p.categoria?.nombre) || 'Sin categoria'}</p>
                  <p className="text-xs text-gray-400">{p.sku}</p>
                  <p className="text-lg font-bold text-blue-600 mt-1">S/ {Number(p.precio_venta).toFixed(2)}</p>
                  <p className="text-xs text-gray-500">Disponible: {stockDisponible}</p>
                  <button
                    onClick={() => {
                      addItem({
                        id: p.id,
                        nombre: normalizeDisplayText(p.nombre),
                        precio: Number(p.precio_venta),
                        cantidad: 1,
                        sku: p.sku,
                        imagen: imagenPrincipal,
                        stockDisponible,
                      });
                      toast.success(stockDisponible > 0 ? 'Agregado al carrito' : 'No hay stock disponible');
                    }}
                    disabled={stockDisponible <= 0}
                    className="btn-primary w-full mt-3 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {stockDisponible <= 0 ? 'Sin stock disponible' : 'Agregar al carrito'}
                  </button>
                </div>
              );
            })}
          </div>

          {!productos.length && (
            <div className="text-center py-12 text-gray-500">No se encontraron productos con los filtros actuales.</div>
          )}
        </>
      )}

      <div className="flex justify-center gap-4">
        <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="btn-secondary">Anterior</button>
        <span className="py-2">Página {page}</span>
        <button disabled={page >= (data?.pages || 1)} onClick={() => setPage(p => p + 1)} className="btn-secondary">Siguiente</button>
      </div>
    </div>
  );
}
