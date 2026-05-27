import React, { createContext, useCallback, useState } from 'react';
import { apiFetch, getToken } from './api';

const CartContextCreate = createContext({});

const countCartItems = (items = []) =>
  items.reduce((total, item) => total + Number(item.quantity || 0), 0);

export default function CartContext({ children }) {
  const [cartCount, setCartCount] = useState(0);

  const setCartFromData = useCallback((cart) => {
    setCartCount(countCartItems(cart?.items || []));
  }, []);

  const refreshCartCount = useCallback(async () => {
    if (!getToken()) {
      setCartCount(0);
      return 0;
    }

    try {
      const cart = await apiFetch('/cart');
      const count = countCartItems(cart.items || []);
      setCartCount(count);
      return count;
    } catch {
      setCartCount(0);
      return 0;
    }
  }, []);

  const clearCartCount = useCallback(() => {
    setCartCount(0);
  }, []);

  return (
    <CartContextCreate.Provider value={{ cartCount, setCartFromData, refreshCartCount, clearCartCount }}>
      {children}
    </CartContextCreate.Provider>
  );
}

export { CartContextCreate };
