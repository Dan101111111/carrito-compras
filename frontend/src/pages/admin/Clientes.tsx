import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import { AdminHelpDisclosure } from '../../components/admin/AdminHelpDisclosure';

type Cliente = {
  id: number;
  usuario_id: number;
  nombre: string;
  email: string;
  telefono?: string | null;
  activo: boolean;
  fecha_registro: string;
  total_ordenes: number;
  total_direcciones: number;
  total_gastado: number;
  ultima_orden?: string | null;
  direccion_principal?: {
    ciudad: string;
    departamento?: string | null;
    direccion_linea1: string;
    telefono?: string | null;
    principal: boolean;
  } | null;
};

type ClientesResponse = {
  data: Cliente[];
  pages: number;
  summary: {
    totalClientes: number;
    clientesConOrdenes: number;
    clientesSinOrdenes: number;
    ingresosGenerados: number;
  };
};

export function Clientes() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery<ClientesResponse>({
    queryKey: ['clientes', page, search],
    queryFn: () => api.get('/clientes', { params: { page, limit: 10, search } }).then((r) => r.data),
  });

  const summary = data?.summary;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Clientes</h1>
        <p className="text-sm text-gray-600 mt-1">Consulta tus clientes registrados y su actividad comercial básica.</p>
      </div>

      <AdminHelpDisclosure title="Qué puedes revisar aquí">
        Este módulo resume la actividad comercial por cliente para identificar recurrencia, clientes sin compras y el ingreso generado por su historial.
      </AdminHelpDisclosure>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Clientes', value: summary?.totalClientes ?? 0, color: 'border-blue-500', description: 'Cantidad de clientes registrados en el sistema.' },
          { label: 'Con Órdenes', value: summary?.clientesConOrdenes ?? 0, color: 'border-green-500', description: 'Clientes que ya generaron al menos una orden.' },
          { label: 'Sin Órdenes', value: summary?.clientesSinOrdenes ?? 0, color: 'border-yellow-500', description: 'Clientes registrados que aún no tienen compras.' },
          { label: 'Ingresos Generados', value: `S/ ${(summary?.ingresosGenerados ?? 0).toFixed(2)}`, color: 'border-purple-500', description: 'Suma total vendida a la base actual de clientes.' },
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
        placeholder="Buscar por nombre, email o teléfono..."
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
        className="input-field max-w-md"
      />

      <div className="card overflow-x-auto bg-white">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 border-b border-gray-200">
            <tr>
              {['Cliente', 'Contacto', 'Registro', 'Órdenes', 'Direcciones', 'Total Gastado', 'Última Orden', 'Estado'].map((h) => (
                <th key={h} className="px-4 py-3 text-left font-semibold text-gray-700">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {isLoading ? (
              <tr>
                <td colSpan={8} className="text-center py-8 text-gray-500">Cargando clientes...</td>
              </tr>
            ) : (
              data?.data?.map((cliente) => (
                <tr key={cliente.id} className="hover:bg-gray-50 transition-colors align-top">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{cliente.nombre}</p>
                    <p className="text-xs text-gray-500">ID usuario: {cliente.usuario_id}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    <p>{cliente.email}</p>
                    <p className="text-xs text-gray-500 mt-1">{cliente.telefono || 'Sin teléfono'}</p>
                    <p className="text-xs text-gray-500 mt-1">{cliente.direccion_principal ? `${cliente.direccion_principal.ciudad}${cliente.direccion_principal.departamento ? `, ${cliente.direccion_principal.departamento}` : ''}` : 'Sin dirección principal'}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-700">{new Date(cliente.fecha_registro).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-gray-900">{cliente.total_ordenes}</td>
                  <td className="px-4 py-3 text-gray-900">{cliente.total_direcciones}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">S/ {cliente.total_gastado.toFixed(2)}</td>
                  <td className="px-4 py-3 text-gray-700">{cliente.ultima_orden ? new Date(cliente.ultima_orden).toLocaleDateString() : 'Sin compras'}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${cliente.activo ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-700'}`}>
                      {cliente.activo ? 'Activo' : 'Inactivo'}
                    </span>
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
    </div>
  );
}
