import { Link } from 'react-router-dom';
import { FaBoxOpen, FaShoppingCart, FaShieldAlt, FaSignInAlt, FaSignOutAlt, FaStore, FaUser, FaClipboardList } from 'react-icons/fa';
import { useCartStore } from '../../stores/cartStore';
import { useAuthStore } from '../../stores/authStore';

export function Navbar() {
  const totalItems = useCartStore(s => s.totalItems);

  const { isAuthenticated, user, logout } = useAuthStore();
  const canAccessAdmin = user ? [2, 3, 4, 5].includes(user.rol_id) : false;

  return (
    <nav className="bg-white shadow-sm border-b sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-blue-600 flex items-center gap-2"><FaStore /> <span>E-Commerce</span></Link>
        <div className="flex items-center gap-4 text-sm">
          <Link to="/catalogo" className="hover:text-blue-600 flex items-center gap-2"><FaBoxOpen /> <span>Catálogo</span></Link>
          <Link to="/carrito" className="hover:text-blue-600 relative flex items-center gap-2">
            <FaShoppingCart />
            <span>Carrito</span>
            {totalItems() > 0 && <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center">{totalItems()}</span>}
          </Link>
          {isAuthenticated ? (
            <>
              <Link to="/perfil" className="hover:text-blue-600 flex items-center gap-2"><FaUser /> <span>Perfil</span></Link>
              <Link to="/mis-pedidos" className="hover:text-blue-600 flex items-center gap-2"><FaClipboardList /> <span>Mis Pedidos</span></Link>
              {canAccessAdmin && <Link to={user?.rol_id === 4 ? '/admin/productos' : user?.rol_id === 5 ? '/admin/ordenes' : '/admin'} className="hover:text-blue-600 flex items-center gap-2"><FaShieldAlt /> <span>Admin</span></Link>}
              <button onClick={logout} className="text-red-600 hover:underline flex items-center gap-2"><FaSignOutAlt /> <span>Salir</span></button>
            </>
          ) : (
            <Link to="/login" className="btn-primary text-xs px-3 py-1 flex items-center gap-2"><FaSignInAlt /> <span>Iniciar sesión</span></Link>
          )}
        </div>
      </div>
    </nav>
  );
}