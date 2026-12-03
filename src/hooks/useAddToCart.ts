import { useCallback } from 'react';
import toast from 'react-hot-toast';
import { useCart } from '@/context/CartContext';
import type { Product } from '@/types';

export function useAddToCart() {
  const { addItem } = useCart();

  return useCallback(
    (product: Product, quantity = 1, options?: { size?: string; color?: string }) => {
      const result = addItem(product, quantity, options);
      const label = options?.size || options?.color
        ? `${product.name} (${[options?.color, options?.size ? `Size ${options.size}` : ''].filter(Boolean).join(', ')})`
        : product.name;

      if (result === 'added') toast.success(`Added ${label} to bag`);
      else if (result === 'limit-reached') toast.error(`Maximum available stock reached for ${product.name}`);
      else toast.error(`${product.name} is currently out of stock`);
      return result;
    },
    [addItem],
  );
}
