/* eslint react-refresh/only-export-components: off */
import { createContext, useState, useEffect, useContext } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedCart = JSON.parse(localStorage.getItem('flowerCart') || '[]');
      if (!Array.isArray(savedCart)) return [];
      return savedCart.filter((item) => (
        item && typeof item.product === 'string' && typeof item.name === 'string' &&
        Number.isFinite(item.price) && Number.isInteger(item.quantity) && item.quantity > 0
      )).map((item) => ({
        ...item,
        image: item.image || 'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=800&q=80',
        quantity: Math.min(item.quantity, 20),
      }));
    } catch {
      return [];
    }
  });

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem('flowerCart', JSON.stringify(cartItems));
    } catch {
      // Keep the in-memory cart available when browser storage is full or blocked.
    }
  }, [cartItems]);

  const addToCart = (product, quantity = 1) => {
    setCartItems((prevItems) => {
      const existingItemIndex = prevItems.findIndex((item) => item.product === product._id);
      
      const price = product.salePrice ?? product.price;
      const image = product.images?.[0] || 'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=800&q=80';

      if (existingItemIndex > -1) {
        const newItems = [...prevItems];
        newItems[existingItemIndex] = {
          ...newItems[existingItemIndex],
          name: product.name,
          price,
          image,
          quantity: Math.min(20, newItems[existingItemIndex].quantity + quantity),
        };
        return newItems;
      } else {
        return [
          ...prevItems,
          {
            product: product._id,
            name: product.name,
            price: price,
            image,
            quantity: Math.min(20, quantity),
          },
        ];
      }
    });
  };

  const removeFromCart = (productId) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.product !== productId));
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.product === productId ? { ...item, quantity: Math.min(20, quantity) } : item
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  const cartTotal = cartItems.reduce((total, item) => total + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
