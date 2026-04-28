import { useMemo, useState } from 'react';
import { useQueries } from '@tanstack/react-query';
import { useCartStore } from '../../stores/cartStore';
import { Link } from 'react-router-dom';
import api from '../../services/api';

type ProductoResponse = {
  stock?: {
    stock_fisico?: number;
    stock_reservado?: number;
  };
};

export function Carrito() {
  const { items, removeItem, updateQuantity, totalItems, totalPrice } = useCartStore();
  const [quantityInputs, setQuantityInputs] = useState<Record<number, string>>({});

  const stockQueries = useQueries({
    queries: items.map((item) => ({
      queryKey: ['producto-stock', item.id],

      queryFn: async () => {
        const response = await api.get(`/productos/${item.id}`);
        const producto = response.data.data as ProductoResponse;
        const stockFisico = producto.stock?.stock_fisico ?? 0;
        const stockReservado = producto.stock?.stock_reservado ?? 0;
        return stockFisico - stockReservado;
      },
      enabled: items.length > 0,
      staleTime: 30000,
    })),
  });

  const stockDisponiblePorProducto = useMemo(
    () => items.reduce<Record<number, number>>((acc, item, index) => {
      const queryValue = stockQueries[index]?.data;
      acc[item.id] = typeof queryValue === 'number' ? queryValue : item.stockDisponible ?? item.cantidad;
      return acc;
    }, {}),
    [items, stockQueries]
  );

  const hasStockIssues = items.some((item) => item.cantidad > (stockDisponiblePorProducto[item.id] ?? item.cantidad) || (stockDisponiblePorProducto[item.id] ?? 0) <= 0);

  const handleQuantityInput = (itemId: number, rawValue: string) => {
    if (!/^\d*$/.test(rawValue)) return;

    setQuantityInputs((prev) => ({ ...prev, [itemId]: rawValue }));

    if (!rawValue) return;

    const nextCantidad = Number(rawValue);
    if (!Number.isInteger(nextCantidad) || nextCantidad <= 0) return;

    const stockDisponible = stockDisponiblePorProducto[itemId];
    if (typeof stockDisponible === 'number' && nextCantidad > stockDisponible) return;

    updateQuantity(itemId, nextCantidad);
  };

  const handleQuantityBlur = (itemId: number) => {
    const rawValue = quantityInputs[itemId];
    const item = items.find((entry) => entry.id === itemId);
    if (!item) return;

    const stockDisponible = stockDisponiblePorProducto[itemId] ?? item.cantidad;

    if (!rawValue) {
      setQuantityInputs((prev) => ({ ...prev, [itemId]: String(item.cantidad) }));
      return;
    }

    const nextCantidad = Number(rawValue);
    if (!Number.isInteger(nextCantidad) || nextCantidad <= 0) {
      updateQuantity(itemId, 1);
      setQuantityInputs((prev) => ({ ...prev, [itemId]: '1' }));
      return;
    }

    if (nextCantidad > stockDisponible) {
      if (stockDisponible <= 0) {
        setQuantityInputs((prev) => ({ ...prev, [itemId]: String(item.cantidad) }));
        return;
      }

      const cantidadAjustada = stockDisponible;
      updateQuantity(itemId, cantidadAjustada);
      setQuantityInputs((prev) => ({ ...prev, [itemId]: String(cantidadAjustada) }));
      return;
    }

    updateQuantity(itemId, nextCantidad);
    setQuantityInputs((prev) => ({ ...prev, [itemId]: String(nextCantidad) }));
  };

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto p-6 text-center">
        <h1 className="text-3xl font-bold mb-4">Carrito</h1>
        <p className="text-gray-500">Tu carrito está vacío.</p>
        <Link to="/catalogo" className="btn-primary inline-block mt-4">Ver catálogo</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-4">
      <h1 className="text-3xl font-bold">Carrito ({totalItems()} items)</h1>
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.id} className="card flex flex-col md:flex-row md:items-center gap-4">
            <div className="w-16 h-16 rounded-lg border border-gray-200 bg-gray-50 overflow-hidden shrink-0">
              {item.imagen ? (
                <img src={item.imagen} alt={item.nombre} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-400">Sin imagen</div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold">{item.nombre}</p>
              <p className="text-sm text-gray-400">{item.sku}</p>
              <p className="text-blue-600 font-bold">S/ {item.precio.toFixed(2)}</p>
            </div>

            <div className="w-full md:w-52">
              <label className="block text-sm font-medium text-gray-700 mb-1">Cantidad</label>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const nextCantidad = Math.max(1, item.cantidad - 1);
                    updateQuantity(item.id, nextCantidad);
                    setQuantityInputs((prev) => ({ ...prev, [item.id]: String(nextCantidad) }));
                  }}
                  className="w-8 h-8 border rounded flex items-center justify-center"
                  type="button"
                >
                  -
                </button>

                <input
                  type="text"
                  inputMode="numeric"
                  value={quantityInputs[item.id] ?? String(item.cantidad)}
                  onChange={(e) => handleQuantityInput(item.id, e.target.value)}
                  onBlur={() => handleQuantityBlur(item.id)}
                  className="input-field text-center"
                />
                <button
                  onClick={() => {
                    const stockDisponible = stockDisponiblePorProducto[item.id];
                    if (typeof stockDisponible === 'number' && item.cantidad >= stockDisponible) return;
                    const nextCantidad = item.cantidad + 1;
                    updateQuantity(item.id, nextCantidad);
                    setQuantityInputs((prev) => ({ ...prev, [item.id]: String(nextCantidad) }));
                  }}
                  className="w-8 h-8 border rounded flex items-center justify-center"
                  type="button"
                >
                  +
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-1">Stock disponible: {stockDisponiblePorProducto[item.id] ?? item.stockDisponible ?? item.cantidad}</p>
              {(Number(quantityInputs[item.id] ?? item.cantidad) > (stockDisponiblePorProducto[item.id] ?? item.cantidad)) && (
                <p className="text-xs text-red-600 mt-1">Ya no hay stock suficiente, elige una cantidad menor.</p>
              )}
              {((stockDisponiblePorProducto[item.id] ?? 0) <= 0) && (
                <p className="text-xs text-red-600 mt-1">Este producto ya no tiene stock disponible. Quita el producto o ajusta tu pedido.</p>
              )}
            </div>

            <p className="font-bold md:w-24 md:text-right">S/ {(item.precio * item.cantidad).toFixed(2)}</p>
            <button onClick={() => removeItem(item.id)} className="text-red-600 text-sm hover:underline md:self-center">Quitar</button>
          </div>
        ))}
      </div>

      {hasStockIssues && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          Hay productos con cantidad mayor al stock disponible. Corrige el carrito antes de continuar con el pago.
        </div>
      )}

      <div className="card text-right">
        <p className="text-xl font-bold">Total: S/ {totalPrice().toFixed(2)}</p>
        <Link
          to={hasStockIssues ? '#' : '/checkout'}
          onClick={(e) => {
            if (hasStockIssues) e.preventDefault();
          }}
          className={`inline-block mt-3 ${hasStockIssues ? 'btn-secondary opacity-60 cursor-not-allowed pointer-events-none' : 'btn-primary'}`}
        >
          Proceder al pago
        </Link>
      </div>
    </div>
  );
}
