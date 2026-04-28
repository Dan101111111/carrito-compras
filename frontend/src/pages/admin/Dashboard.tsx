import { useEffect, useState } from 'react';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { AdminHelpDisclosure } from '../../components/admin/AdminHelpDisclosure';
import api from '../../services/api';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82ca9d'];

type DashboardKpis = {
  ventasTotales?: number;
  ticketPromedio?: number;
  ordenesPendientes?: number;
  productosBajoStock?: number;
  productosSinStock?: number;
  totalOrdenes?: number;
  totalProductos?: number;
};

type VentaDiaria = {
  fecha: string;
  total: number;
  cantidad: number;
};

type VentaCategoria = {
  categoria: string;
  total: number;
};

type TopProducto = {
  nombre: string;
  cantidad_vendida: number;
};

type OrdenEstado = {
  nombre: string;
  cantidad: number;
};

function EmptyChart({ message }: { message: string }) {
  return <div className="flex h-full items-center justify-center text-sm text-gray-500">{message}</div>;
}

export function Dashboard() {
  const [kpis, setKpis] = useState<DashboardKpis>({});

  const [ventasDiarias, setVentasDiarias] = useState<VentaDiaria[]>([]);
  const [ventasCategoria, setVentasCategoria] = useState<VentaCategoria[]>([]);
  const [topProductos, setTopProductos] = useState<TopProducto[]>([]);
  const [ordenesEstado, setOrdenesEstado] = useState<OrdenEstado[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.allSettled([
      api.get('/dashboard/kpis'),
      api.get('/dashboard/ventas-diarias'),
      api.get('/dashboard/ventas-categoria'),
      api.get('/dashboard/top-productos'),
      api.get('/dashboard/ordenes-estado'),
    ])
      .then(([k, vd, vc, tp, oe]) => {
        if (k.status === 'fulfilled') {
          setKpis(k.value.data.data || {});
        }

        if (vd.status === 'fulfilled') {
          setVentasDiarias(
            (vd.value.data.data || []).map((item: VentaDiaria) => ({
              fecha: item.fecha,
              total: Number(item.total || 0),
              cantidad: Number(item.cantidad || 0),
            }))
          );
        }

        if (vc.status === 'fulfilled') {
          setVentasCategoria(
            (vc.value.data.data || []).map((item: VentaCategoria) => ({
              categoria: item.categoria,
              total: Number(item.total || 0),
            }))
          );
        }

        if (tp.status === 'fulfilled') {
          setTopProductos(
            (tp.value.data.data || []).map((item: TopProducto) => ({
              nombre: item.nombre,
              cantidad_vendida: Number(item.cantidad_vendida || 0),
            }))
          );
        }

        if (oe.status === 'fulfilled') {
          setOrdenesEstado(
            (oe.value.data.data || []).map((item: OrdenEstado) => ({
              nombre: item.nombre,
              cantidad: Number(item.cantidad || 0),
            }))
          );
        }

        const failedRequests = [k, vd, vc, tp, oe].filter((result) => result.status === 'rejected').length;

        if (failedRequests > 0) {
          setError(`No se pudieron cargar ${failedRequests} bloque(s) del dashboard.`);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-center">Cargando dashboard...</div>;

  const kpiCards = [
    { label: 'Ventas Totales', value: `S/ ${Number(kpis.ventasTotales || 0).toFixed(2)}`, color: 'border-blue-500', description: 'Monto acumulado vendido en el alcance mostrado por el dashboard.' },
    { label: 'Ticket Promedio', value: `S/ ${Number(kpis.ticketPromedio || 0).toFixed(2)}`, color: 'border-green-500', description: 'Promedio de gasto por orden registrada.' },
    { label: 'Órdenes Pendientes', value: kpis.ordenesPendientes || 0, color: 'border-yellow-500', description: 'Pedidos que todavía requieren atención o avance operativo.' },
    { label: 'Stock Bajo', value: kpis.productosBajoStock || 0, color: 'border-amber-500', description: 'Productos cuyo stock disponible está en o por debajo del mínimo.' },
    { label: 'Sin Stock', value: kpis.productosSinStock || 0, color: 'border-red-500', description: 'Productos sin unidades disponibles para vender.' },
    { label: 'Total Órdenes', value: kpis.totalOrdenes || 0, color: 'border-purple-500', description: 'Cantidad total de órdenes registradas.' },
    { label: 'Total Productos', value: kpis.totalProductos || 0, color: 'border-indigo-500', description: 'Productos activos considerados en el panel.' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
      </div>

      <AdminHelpDisclosure title="Qué estás viendo en este panel">
        Vista rápida de ventas, órdenes e inventario para seguimiento diario. Algunos bloques son globales y otros muestran comportamiento reciente o acumulado.
      </AdminHelpDisclosure>

      {error ? <div className="rounded-lg border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-800">{error}</div> : null}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-4">
        {kpiCards.map((k, i) => (
          <div key={i} className={`card relative border-l-4 ${k.color} bg-white pr-12`}>
            <AdminHelpDisclosure title={k.label} variant="floating" summaryLabel="Info" className="absolute right-3 top-3">
              {k.description}
            </AdminHelpDisclosure>

            <p className="text-xs text-gray-600 uppercase font-medium">{k.label}</p>

            <p className="text-2xl font-bold mt-1 text-gray-900">{k.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card bg-white">
          <div className="mb-4 flex items-start justify-between gap-4">
            <h2 className="text-lg font-semibold text-gray-900">Ventas Diarias (30 días)</h2>
            <AdminHelpDisclosure title="Ventas Diarias" variant="floating" summaryLabel="Info">
              Muestra la evolución reciente de ventas por fecha para identificar subidas o caídas rápidas.
            </AdminHelpDisclosure>
          </div>
          <div className="w-full" style={{ height: '300px' }}>
            {ventasDiarias.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={ventasDiarias}>
                  <XAxis dataKey="fecha" tick={{ fontSize: 11, fill: '#6b7280' }} stroke="#9ca3af" />
                  <YAxis tick={{ fontSize: 11, fill: '#6b7280' }} stroke="#9ca3af" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                    itemStyle={{ color: '#374151' }}
                  />
                  <Area type="monotone" dataKey="total" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart message="No hay ventas recientes para graficar." />
            )}
          </div>
        </div>

        <div className="card bg-white">
          <div className="mb-4 flex items-start justify-between gap-4">
            <h2 className="text-lg font-semibold text-gray-900">Ventas por Categoría (acumulado)</h2>
            <AdminHelpDisclosure title="Ventas por Categoría" variant="floating" summaryLabel="Info">
              Resume qué categorías concentran más ventas dentro del alcance acumulado del panel.
            </AdminHelpDisclosure>
          </div>
          <div className="w-full" style={{ height: '300px' }}>
            {ventasCategoria.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ventasCategoria}>
                  <XAxis dataKey="categoria" tick={{ fontSize: 11, fill: '#6b7280' }} stroke="#9ca3af" />
                  <YAxis tick={{ fontSize: 11, fill: '#6b7280' }} stroke="#9ca3af" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                    itemStyle={{ color: '#374151' }}
                  />
                  <Bar dataKey="total" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart message="No hay ventas por categoría para mostrar." />
            )}
          </div>
        </div>

        <div className="card bg-white">
          <div className="mb-4 flex items-start justify-between gap-4">
            <h2 className="text-lg font-semibold text-gray-900">Distribución por Estado (global)</h2>
            <AdminHelpDisclosure title="Distribución por Estado" variant="floating" summaryLabel="Info">
              Indica cómo se reparten todas las órdenes según su estado actual dentro de la vista global.
            </AdminHelpDisclosure>
          </div>
          <div className="w-full" style={{ height: '300px' }}>
            {ordenesEstado.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={ordenesEstado}
                    dataKey="cantidad"
                    nameKey="nombre"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    innerRadius={40}
                    label={(props) => {
                      const name = props?.payload?.nombre ?? '';
                      const percent = props?.percent ?? 0;
                      return `${name} ${(percent * 100).toFixed(0)}%`;
                    }}
                  >
                    {ordenesEstado.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                    itemStyle={{ color: '#374151' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart message="No hay órdenes por estado para mostrar." />
            )}
          </div>
        </div>

        <div className="card bg-white">
          <div className="mb-4 flex items-start justify-between gap-4">
            <h2 className="text-lg font-semibold text-gray-900">Top 10 Productos (acumulado)</h2>
            <AdminHelpDisclosure title="Top 10 Productos" variant="floating" summaryLabel="Info">
              Ordena los productos más vendidos para reconocer cuáles impulsan más rotación comercial.
            </AdminHelpDisclosure>
          </div>
          <div className="w-full" style={{ height: '300px' }}>
            {topProductos.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart layout="vertical" data={topProductos}>
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#6b7280' }} stroke="#9ca3af" />
                  <YAxis dataKey="nombre" type="category" width={140} tick={{ fontSize: 11, fill: '#6b7280' }} stroke="#9ca3af" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                    itemStyle={{ color: '#374151' }}
                  />
                  <Bar dataKey="cantidad_vendida" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart message="No hay productos vendidos para mostrar." />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
