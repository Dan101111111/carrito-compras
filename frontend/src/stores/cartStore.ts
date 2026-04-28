import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CartItem {
  id: number;
  nombre: string;
  precio: number;
  cantidad: number;
  imagen?: string;
  sku: string;
  stockDisponible?: number;
}

interface CartState {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (id: number) => void;
  updateQuantity: (id: number, cantidad: number) => void;
  clearCart: () => void;
  totalItems: () => number;
  totalPrice: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item) => {
        const maxCantidad = typeof item.stockDisponible === 'number' ? Math.max(0, item.stockDisponible) : undefined;
        const existing = get().items.find((i) => i.id === item.id);
        if (existing) {
          set({
            items: get().items.map((i) => i.id === item.id
              ? {
                  ...i,
                  stockDisponible: item.stockDisponible ?? i.stockDisponible,
                  cantidad: maxCantidad !== undefined ? Math.min(i.cantidad + item.cantidad, maxCantidad) : i.cantidad + item.cantidad,
                }
              : i),
          });
        } else {
          set({
            items: [
              ...get().items,
              {
                ...item,
                cantidad: maxCantidad !== undefined ? Math.min(item.cantidad, maxCantidad) : item.cantidad,
              },
            ],
          });
        }
      },
      removeItem: (id) => set({ items: get().items.filter((i) => i.id !== id) }),
      updateQuantity: (id, cantidad) =>
        set({
          items: get().items.map((i) => {
            if (i.id !== id) return i;
            const maxCantidad = typeof i.stockDisponible === 'number' ? Math.max(1, i.stockDisponible) : undefined;
            const cantidadNormalizada = Math.max(1, Math.floor(cantidad));
            return {
              ...i,
              cantidad: maxCantidad !== undefined ? Math.min(cantidadNormalizada, maxCantidad) : cantidadNormalizada,
            };
          }),
        }),
      clearCart: () => set({ items: [] }),
      totalItems: () => get().items.reduce((acc, i) => acc + i.cantidad, 0),
      totalPrice: () => get().items.reduce((acc, i) => acc + i.precio * i.cantidad, 0),
    }),
    { name: 'cart-storage' }
  )
);