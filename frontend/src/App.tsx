import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { Navbar } from './components/layout/Navbar';
import { AdminSidebar } from './components/layout/AdminSidebar';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Perfil } from './pages/Perfil';
import { Catalogo } from './pages/shop/Catalogo';
import { Carrito } from './pages/shop/Carrito';
import { Checkout } from './pages/shop/Checkout';
import { MisPedidos } from './pages/shop/MisPedidos';
import { Dashboard } from './pages/admin/Dashboard';
import { Productos } from './pages/admin/Productos';
import { Inventario } from './pages/admin/Inventario';
import { Clientes } from './pages/admin/Clientes';
import { Ordenes } from './pages/admin/Ordenes';
import { Reportes } from './pages/admin/Reportes';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex">
      <AdminSidebar />
      <main className="ml-56 flex-1 p-8 min-h-screen">{children}</main>
    </div>
  );
}

function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <Navbar />
      <main>{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/" element={<ShopLayout><Catalogo /></ShopLayout>} />
          <Route path="/catalogo" element={<ShopLayout><Catalogo /></ShopLayout>} />
          <Route path="/carrito" element={<ShopLayout><Carrito /></ShopLayout>} />
          <Route path="/checkout" element={<ShopLayout><Checkout /></ShopLayout>} />

          <Route element={<ProtectedRoute />}>
            <Route path="/perfil" element={<ShopLayout><Perfil /></ShopLayout>} />
            <Route path="/mis-pedidos" element={<ShopLayout><MisPedidos /></ShopLayout>} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={[2, 3]} />}>
            <Route path="/admin" element={<AdminLayout><Dashboard /></AdminLayout>} />
            <Route path="/admin/clientes" element={<AdminLayout><Clientes /></AdminLayout>} />
            <Route path="/admin/reportes" element={<AdminLayout><Reportes /></AdminLayout>} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={[2, 4]} />}>
            <Route path="/admin/productos" element={<AdminLayout><Productos /></AdminLayout>} />
            <Route path="/admin/inventario" element={<AdminLayout><Inventario /></AdminLayout>} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={[2, 3, 5]} />}>
            <Route path="/admin/ordenes" element={<AdminLayout><Ordenes /></AdminLayout>} />
          </Route>
        </Routes>
        <Toaster position="top-right" />
      </BrowserRouter>
    </QueryClientProvider>
  );
}