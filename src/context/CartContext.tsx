import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { CartLine, CartSummary, Product } from '@/types';
import { useStoreSettings } from '@/context/StoreSettingsContext';
import { readStorage, writeStorage } from '@/utils/storage';

const STORAGE_KEY = 'kgn_garments_cart';

export interface StoredCartItem {
  lineKey: string;
  product: Product;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
}

export type AddToCartResult = 'added' | 'out-of-stock' | 'limit-reached';

interface CartContextValue extends CartSummary {
  addItem: (
    product: Product,
    quantity?: number,
    options?: { size?: string; color?: string },
  ) => AddToCartResult;
  setQuantity: (lineKey: string, quantity: number) => void;
  removeItem: (lineKey: string) => void;
  clearCart: () => void;
  getQuantity: (productId: string) => number;
  lineKeyFor: (line: CartLine) => string;
}

const CartContext = createContext<CartContextValue | null>(null);

// eslint-disable-next-line react-refresh/only-export-components
export function makeCartLineKey(productId: string, size: string, color: string): string {
  return `${productId}__${size}__${color}`;
}

function loadCart(): StoredCartItem[] {
  const stored = readStorage<StoredCartItem[]>(STORAGE_KEY, []);
  return stored.filter(
    (entry) =>
      entry &&
      typeof entry.lineKey === 'string' &&
      entry.product &&
      typeof entry.product.id === 'string' &&
      typeof entry.quantity === 'number' &&
      entry.quantity > 0,
  );
}

function clampQuantity(quantity: number, stock: number): number {
  return Math.max(1, Math.min(Math.floor(quantity), Math.max(1, stock)));
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<StoredCartItem[]>(loadCart);
  const { settings } = useStoreSettings();

  useEffect(() => {
    writeStorage(STORAGE_KEY, items);
  }, [items]);

  const addItem = useCallback(
    (
      product: Product,
      quantity = 1,
      options?: { size?: string; color?: string },
    ): AddToCartResult => {
      if (!product || product.stock <= 0) return 'out-of-stock';
      const selectedSize = options?.size || product.sizes?.[0] || '32';
      const selectedColor = options?.color || product.colors?.[0] || 'Classic Blue';
      const lineKey = makeCartLineKey(product.id, selectedSize, selectedColor);

      const currentQuantity = items.find((entry) => entry.lineKey === lineKey)?.quantity ?? 0;
      if (currentQuantity >= product.stock) return 'limit-reached';

      const nextQuantity = Math.min(currentQuantity + quantity, product.stock);
      setItems((current) =>
        current.some((entry) => entry.lineKey === lineKey)
          ? current.map((entry) =>
              entry.lineKey === lineKey ? { ...entry, product, quantity: nextQuantity } : entry,
            )
          : [...current, { lineKey, product, quantity: nextQuantity, selectedSize, selectedColor }],
      );
      return 'added';
    },
    [items],
  );

  const setQuantity = useCallback((lineKey: string, quantity: number) => {
    setItems((current) =>
      current.map((entry) =>
        entry.lineKey === lineKey
          ? { ...entry, quantity: clampQuantity(quantity, entry.product.stock) }
          : entry,
      ),
    );
  }, []);

  const removeItem = useCallback((lineKey: string) => {
    setItems((current) => current.filter((entry) => entry.lineKey !== lineKey));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const summary = useMemo<CartSummary>(() => {
    const lines: CartLine[] = items.map((entry) => ({
      product: entry.product,
      quantity: entry.quantity,
      selectedSize: entry.selectedSize,
      selectedColor: entry.selectedColor,
      lineTotal: entry.product.price * entry.quantity,
      lineSavings: Math.max(0, entry.product.originalPrice - entry.product.price) * entry.quantity,
    }));

    const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
    const savings = lines.reduce((sum, line) => sum + line.lineSavings, 0);
    const threshold = settings.freeDeliveryThreshold ?? 1499;
    const flatCharge = settings.standardDeliveryCharge ?? 79;
    const deliveryCharge = lines.length === 0 || subtotal >= threshold ? 0 : flatCharge;

    return {
      lines,
      itemCount: lines.reduce((sum, line) => sum + line.quantity, 0),
      subtotal,
      savings,
      deliveryCharge,
      total: subtotal + deliveryCharge,
    };
  }, [items, settings.freeDeliveryThreshold, settings.standardDeliveryCharge]);

  const getQuantity = useCallback(
    (productId: string) =>
      items
        .filter((entry) => entry.product.id === productId)
        .reduce((sum, entry) => sum + entry.quantity, 0),
    [items],
  );

  const lineKeyFor = useCallback(
    (line: CartLine) => makeCartLineKey(line.product.id, line.selectedSize, line.selectedColor),
    [],
  );

  const value = useMemo<CartContextValue>(
    () => ({ ...summary, addItem, setQuantity, removeItem, clearCart, getQuantity, lineKeyFor }),
    [summary, addItem, setQuantity, removeItem, clearCart, getQuantity, lineKeyFor],
  );

  return createElement(CartContext.Provider, { value }, children);
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider');
  return context;
}
