import { NavLink } from 'react-router-dom';
import { FaArrowLeft, FaBoxOpen, FaChartBar, FaReceipt, FaUsers, FaWarehouse, FaFilePdf } from 'react-icons/fa';
import { useAuthStore } from '../../stores/authStore';

const menu = [
  { path: '/', label: 'Volver a tienda', icon: FaArrowLeft, end: true, roles: [2, 3, 4, 5] },
  { path: '/admin', label: 'Dashboard', icon: FaChartBar, end: true, roles: [2, 3] },
  { path: '/admin/clientes', label: 'Clientes', icon: FaUsers, roles: [2, 3] },
  { path: '/admin/productos', label: 'Productos', icon: FaBoxOpen, roles: [2, 4] },
  { path: '/admin/inventario', label: 'Inventario', icon: FaWarehouse, roles: [2, 4] },
  { path: '/admin/ordenes', label: 'Órdenes', icon: FaReceipt, roles: [2, 3, 5] },
  { path: '/admin/reportes', label: 'Reportes', icon: FaFilePdf, roles: [2, 3] },
];

export function AdminSidebar() {
  const user = useAuthStore((state) => state.user);
  const visibleMenu = menu.filter((item) => user && item.roles.includes(user.rol_id));

  return (
    <aside className="w-56 bg-white border-r h-screen fixed left-0 top-0 pt-16">
      <nav className="mt-4">
        {visibleMenu.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center gap-2 px-6 py-3 text-sm hover:bg-blue-50 hover:text-blue-600 transition-colors ${isActive ? 'bg-blue-50 text-blue-600 border-r-4 border-blue-600 font-medium' : 'text-gray-700'}`
            }
          >
            <item.icon />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}