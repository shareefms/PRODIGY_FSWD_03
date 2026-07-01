import { useEffect, useMemo, useState } from "react";

const CART_KEY = "namma-local-store-cart";

function readCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

export function useCart() {
  const [items, setItems] = useState(readCart);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  function addItem(product) {
    setItems((currentItems) => {
      const existing = currentItems.find((item) => item.id === product.id);

      if (existing) {
        return currentItems.map((item) =>
          item.id === product.id
            ? {
                ...item,
                quantity: Math.min(item.inventory, item.quantity + 1)
              }
            : item
        );
      }

      return [
        ...currentItems,
        {
          id: product.id,
          name: product.name,
          image: product.image,
          price: product.price,
          unit: product.unit,
          inventory: product.inventory,
          quantity: 1
        }
      ];
    });
  }

  function updateQuantity(productId, quantity) {
    setItems((currentItems) =>
      currentItems
        .map((item) =>
          item.id === productId
            ? {
                ...item,
                quantity: Math.max(1, Math.min(item.inventory, quantity))
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function increment(productId) {
    const item = items.find((cartItem) => cartItem.id === productId);
    if (item) {
      updateQuantity(productId, item.quantity + 1);
    }
  }

  function decrement(productId) {
    const item = items.find((cartItem) => cartItem.id === productId);
    if (item) {
      updateQuantity(productId, item.quantity - 1);
    }
  }

  function removeItem(productId) {
    setItems((currentItems) => currentItems.filter((item) => item.id !== productId));
  }

  function clearCart() {
    setItems([]);
  }

  const summary = useMemo(() => {
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const deliveryFee = subtotal === 0 || subtotal >= 999 ? 0 : 49;
    const total = subtotal + deliveryFee;

    return { count, subtotal, deliveryFee, total };
  }, [items]);

  return {
    items,
    addItem,
    increment,
    decrement,
    removeItem,
    clearCart,
    summary
  };
}
