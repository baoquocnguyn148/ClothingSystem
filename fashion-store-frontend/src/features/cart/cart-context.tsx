"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type CartItem = {
  productId: number;
  productSkuId?: number | null;
  name: string;
  imageUrl?: string;
  price: number;
  quantity: number;
  color?: string | null;
  size?: string | null;
};

type CartContextValue = {
  items: CartItem[];
  total: number;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeItem: (lineId: string | number) => void;
  updateQty: (lineId: string | number, quantity: number) => void;
  clear: () => void;
  getLineId: (item: Pick<CartItem, "productId" | "productSkuId">) => string;
};

const STORAGE_KEY = "bn_cart_items";
const CartContext = createContext<CartContextValue | undefined>(undefined);

const getLineId = (item: Pick<CartItem, "productId" | "productSkuId">) =>
  `${item.productId}:${item.productSkuId ?? "default"}`;

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      setItems(JSON.parse(raw));
    } catch {
      setItems([]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (item: Omit<CartItem, "quantity">, quantity = 1) => {
    setItems((prev) => {
      const nextLineId = getLineId(item);
      const existing = prev.find((x) => getLineId(x) === nextLineId);
      if (existing) {
        return prev.map((x) =>
          getLineId(x) === nextLineId ? { ...x, quantity: x.quantity + quantity } : x
        );
      }
      return [...prev, { ...item, quantity }];
    });
  };

  const removeItem = (lineId: string | number) =>
    setItems((prev) => prev.filter((x) => getLineId(x) !== String(lineId)));

  const updateQty = (lineId: string | number, quantity: number) =>
    setItems((prev) =>
      prev.map((x) => (getLineId(x) === String(lineId) ? { ...x, quantity: Math.max(1, quantity) } : x))
    );

  const clear = () => setItems([]);

  const total = useMemo(() => items.reduce((acc, item) => acc + item.price * item.quantity, 0), [items]);

  return (
    <CartContext.Provider value={{ items, total, addItem, removeItem, updateQty, clear, getLineId }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider.");
  return context;
};
