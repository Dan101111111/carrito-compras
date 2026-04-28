import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import { FaBoxOpen, FaChevronDown, FaChevronUp } from 'react-icons/fa';

type ItemOrden = {
  id: number;
  cantidad: number;
  precio_unitario: string;
  producto: { nombre: string; sku: string };
};

type PagoOrden = {
  id: number;
  estado: string;
  referencia: string | null;
  fecha_pago?: string | null;
};

type Orden = {
  id: number;
  codigo: string;
  fecha_orden: string;
  total: string;
  subtotal: string;
  impuestos: string;
  metodo_pago: string | null;
  estado: { nombre: string };
  items: ItemOrden[];
  pagos?: PagoOrden[];
};

type HistorialEstado = {
  id: number;
  comentario: string | null;
  created_at: string;
  estado: { nombre: string };
  usuario: { nombre: string | null; apellido: string | null; email: string } | null;
};

type OrdenDetalle = Orden & {
  fecha_pago: string | null;
  fecha_envio: string | null;
  fecha_entrega: string | null;
  notas: string | null;
  direccion_envio: {
    nombre_completo: string | null;
    direccion_linea1: string;
    direccion_linea2: string | null;
    ciudad: string;
    departamento: string | null;
    codigo_postal: string | null;
    telefono: string | null;
  };
  metodo_envio: {
    nombre: string;
    costo: string;
    tiempo_estimado_dias: number | null;
  } | null;
  historial_estados: HistorialEstado[];
};

const ESTADO_COLORS: Record<string, string> = {
  Pendiente: 'bg-yellow-100 text-yellow-700',
  Confirmada: 'bg-blue-100 text-blue-700',
  Preparando: 'bg-purple-100 text-purple-700',
  Enviada: 'bg-indigo-100 text-indigo-700',
  Entregada: 'bg-green-100 text-green-700',
  Cancelada: 'bg-red-100 text-red-700',
};

const PAGO_COLORS: Record<string, string> = {
  pendiente: 'bg-amber-100 text-amber-700',
  pagado: 'bg-green-100 text-green-700',
  rechazado: 'bg-red-100 text-red-700',
  anulado: 'bg-gray-100 text-gray-700',
};

function estadoClass(nombre: string) {
  return ESTADO_COLORS[nombre] ?? 'bg-gray-100 text-gray-700';
}

function pagoClass(estado: string) {
  return PAGO_COLORS[estado.toLowerCase()] ?? 'bg-gray-100 text-gray-700';
}

function formatEstadoPago(estado: string | null | undefined) {
  if (!estado) return 'Sin registro';

  const labels: Record<string, string> = {
    pendiente: 'Pendiente',
    pagado: 'Pagado',
    rechazado: 'Rechazado',
    anulado: 'Anulado',
  };

  return labels[estado.toLowerCase()] ?? estado;
}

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

function OrdenCard({ orden }: { orden: Orden }) {
  const [open, setOpen] = useState(false);
  const { data: detalle, isLoading: isLoadingDetalle } = useQuery<OrdenDetalle>({
    queryKey: ['mis-pedidos', orden.id],
    queryFn: () => api.get(`/ordenes/mis-pedidos/${orden.id}`).then((r) => r.data.data),
    enabled: open,
    staleTime: 1000 * 60 * 5,
  });

  const ordenActual = detalle ?? orden;
  const pagoActual = ordenActual.pagos?.[0] ?? null;

  const fechasClave = [
    { label: 'Pago', value: detalle?.fecha_pago },
    { label: 'Envío', value: detalle?.fecha_envio },
    { label: 'Entrega', value: detalle?.fecha_entrega },
  ].filter((item) => item.value);

  return (
    <div className="card bg-white border border-gray-200">
      <div
        className="flex items-center justify-between cursor-pointer"
        onClick={() => setOpen(o => !o)}
      >
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <span className="font-bold text-gray-900">{orden.codigo}</span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${estadoClass(orden.estado.nombre)}`}>
              {orden.estado.nombre}
            </span>
            {pagoActual && (
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${pagoClass(pagoActual.estado)}`}>
                Pago {formatEstadoPago(pagoActual.estado)}
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500">
            {new Date(orden.fecha_orden).toLocaleDateString('es-PE', { day: '2-digit', month: 'long', year: 'numeric' })}
            {orden.metodo_pago && <span className="ml-3">· {formatMetodoPago(orden.metodo_pago)}</span>}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <span className="font-bold text-lg text-blue-600">S/ {Number(orden.total).toFixed(2)}</span>
          {open ? <FaChevronUp className="text-gray-400" /> : <FaChevronDown className="text-gray-400" />}
        </div>
      </div>

      {open && (
        <div className="mt-4 pt-4 border-t space-y-2">
          {isLoadingDetalle && (
            <div className="text-sm text-gray-500 pb-2">Cargando detalle del pedido...</div>
          )}

          {(ordenActual.items ?? []).map(item => (
            <div key={item.id} className="flex justify-between text-sm">
              <div>
                <span className="font-medium">{item.producto.nombre}</span>
                <span className="text-gray-400 text-xs ml-2">({item.producto.sku})</span>
                <span className="text-gray-500 ml-2">× {item.cantidad}</span>
              </div>
              <span className="text-gray-700">S/ {(Number(item.precio_unitario) * item.cantidad).toFixed(2)}</span>
            </div>
          ))}

          {detalle?.direccion_envio && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3">
              <div className="rounded-xl bg-gray-50 border border-gray-200 p-3">
                <p className="text-xs uppercase tracking-wide text-gray-500 font-semibold">Dirección de envío</p>
                <p className="mt-2 text-sm font-medium text-gray-900">{detalle.direccion_envio.nombre_completo || 'Sin nombre de referencia'}</p>
                <p className="text-sm text-gray-600">{detalle.direccion_envio.direccion_linea1}</p>
                {detalle.direccion_envio.direccion_linea2 && <p className="text-sm text-gray-600">{detalle.direccion_envio.direccion_linea2}</p>}
                <p className="text-sm text-gray-600">{[detalle.direccion_envio.ciudad, detalle.direccion_envio.departamento, detalle.direccion_envio.codigo_postal].filter(Boolean).join(', ')}</p>
                {detalle.direccion_envio.telefono && <p className="text-sm text-gray-600">Tel: {detalle.direccion_envio.telefono}</p>}
              </div>

              <div className="rounded-xl bg-gray-50 border border-gray-200 p-3 space-y-2">
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-500 font-semibold">Envío y seguimiento</p>
                  <p className="text-sm text-gray-700">Método de pago: <span className="font-medium text-gray-900">{formatMetodoPago(detalle.metodo_pago)}</span></p>
                  {pagoActual && (
                    <p className="text-sm text-gray-700">
                      Estado del pago: <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${pagoClass(pagoActual.estado)}`}>{formatEstadoPago(pagoActual.estado)}</span>
                    </p>
                  )}
                  {pagoActual?.referencia && (
                    <p className="text-sm text-gray-700">Referencia: <span className="font-medium text-gray-900">{pagoActual.referencia}</span></p>
                  )}
                </div>

                {fechasClave.length > 0 && (
                  <div className="space-y-1">
                    {fechasClave.map((fecha) => (
                      <p key={fecha.label} className="text-sm text-gray-700">
                        {fecha.label}: <span className="font-medium text-gray-900">{new Date(String(fecha.value)).toLocaleDateString('es-PE', { day: '2-digit', month: 'long', year: 'numeric' })}</span>
                      </p>
                    ))}
                  </div>
                )}

                {detalle.notas && (
                  <p className="text-sm text-gray-700">Notas: <span className="text-gray-900">{detalle.notas}</span></p>
                )}
              </div>
            </div>
          )}

          {detalle?.historial_estados?.length ? (
            <div className="pt-3">
              <p className="text-xs uppercase tracking-wide text-gray-500 font-semibold mb-2">Historial del pedido</p>
              <div className="space-y-2">
                {detalle.historial_estados.map((evento) => (
                  <div key={evento.id} className="rounded-xl border border-gray-200 px-3 py-2 bg-white">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-1">
                      <span className="text-sm font-semibold text-gray-900">{evento.estado.nombre}</span>
                      <span className="text-xs text-gray-500">{new Date(evento.created_at).toLocaleString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    {evento.comentario && <p className="text-sm text-gray-600 mt-1">{evento.comentario}</p>}
                    {evento.usuario && (
                      <p className="text-xs text-gray-500 mt-1">
                        Registrado por {`${evento.usuario.nombre ?? ''} ${evento.usuario.apellido ?? ''}`.trim() || evento.usuario.email}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <div className="border-t pt-2 mt-2 space-y-1 text-sm text-gray-500">
            <div className="flex justify-between">
              <span>Subtotal</span><span>S/ {Number(ordenActual.subtotal).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>IGV (18%)</span><span>S/ {Number(ordenActual.impuestos).toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-gray-900">
              <span>Total</span><span>S/ {Number(ordenActual.total).toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function MisPedidos() {
  const [search, setSearch] = useState('');
  const [estadoFiltro, setEstadoFiltro] = useState('todos');
  const [metodoPagoFiltro, setMetodoPagoFiltro] = useState('todos');

  const { data, isLoading } = useQuery<Orden[]>({
    queryKey: ['mis-pedidos'],
    queryFn: () => api.get('/ordenes/mis-pedidos').then(r => r.data.data),
  });

  const estadosDisponibles = useMemo(
    () => Array.from(new Set((data ?? []).map((orden) => orden.estado.nombre))),
    [data]
  );

  const metodosPagoDisponibles = useMemo(
    () => Array.from(new Set((data ?? []).map((orden) => orden.metodo_pago).filter(Boolean))) as string[],
    [data]
  );

  const filteredData = useMemo(() => {
    const query = search.trim().toLowerCase();

    return (data ?? []).filter((orden) => {
      const matchesSearch = !query
        || orden.codigo.toLowerCase().includes(query)
        || orden.items.some((item) => item.producto.nombre.toLowerCase().includes(query) || item.producto.sku.toLowerCase().includes(query));

      const matchesEstado = estadoFiltro === 'todos' || orden.estado.nombre === estadoFiltro;
      const matchesMetodoPago = metodoPagoFiltro === 'todos' || orden.metodo_pago === metodoPagoFiltro;

      return matchesSearch && matchesEstado && matchesMetodoPago;
    });
  }, [data, estadoFiltro, metodoPagoFiltro, search]);

  const totalGastado = filteredData.reduce((acc, orden) => acc + Number(orden.total), 0);

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Mis Pedidos</h1>
        <p className="text-sm text-gray-500 mt-1">Historial de todas tus órdenes.</p>
      </div>

      {!isLoading && data && data.length > 0 && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="card bg-white">
              <p className="text-xs text-gray-500 uppercase font-medium">Pedidos visibles</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">{filteredData.length}</p>
            </div>
            <div className="card bg-white">
              <p className="text-xs text-gray-500 uppercase font-medium">Total acumulado</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">S/ {totalGastado.toFixed(2)}</p>
            </div>
            <div className="card bg-white">
              <p className="text-xs text-gray-500 uppercase font-medium">Último filtro</p>
              <p className="text-sm font-semibold text-gray-900 mt-2">
                {estadoFiltro === 'todos' ? 'Todos los estados' : estadoFiltro}
              </p>
            </div>
          </div>

          <div className="card bg-white space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Buscar pedido o producto</label>
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="input-field"
                  placeholder="Ej. ORD-123 o zapatillas"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Estado</label>
                <select value={estadoFiltro} onChange={(e) => setEstadoFiltro(e.target.value)} className="input-field">
                  <option value="todos">Todos</option>
                  {estadosDisponibles.map((estado) => (
                    <option key={estado} value={estado}>{estado}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Método de pago</label>
                <select value={metodoPagoFiltro} onChange={(e) => setMetodoPagoFiltro(e.target.value)} className="input-field">
                  <option value="todos">Todos</option>
                  {metodosPagoDisponibles.map((metodo) => (
                    <option key={metodo} value={metodo}>{formatMetodoPago(metodo)}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </>
      )}

      {isLoading && (
        <div className="text-center py-12 text-gray-500">Cargando pedidos...</div>
      )}

      {!isLoading && (!data || data.length === 0) && (
        <div className="text-center py-16 text-gray-400 space-y-3">
          <FaBoxOpen className="mx-auto text-5xl" />
          <p className="text-lg font-medium">Aún no tienes pedidos</p>
          <a href="/catalogo" className="btn-primary inline-block text-sm px-4 py-2">
            Explorar catálogo
          </a>
        </div>
      )}

      {!isLoading && data && data.length > 0 && filteredData.length === 0 && (
        <div className="text-center py-12 text-gray-500 border border-dashed border-gray-300 rounded-2xl bg-white">
          Ningún pedido coincide con los filtros seleccionados.
        </div>
      )}

      {filteredData.length > 0 && (
        <div className="space-y-3">
          {filteredData.map(orden => (
            <OrdenCard key={orden.id} orden={orden} />
          ))}
        </div>
      )}
    </div>
  );
}
