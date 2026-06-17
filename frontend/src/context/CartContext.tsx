// [kiran] Cart Context provider to manage global shopping cart state with local storage persistence
import React, { createContext, useContext, useState, useEffect } from 'react';

export interface CartItem {
  productId: string;
  name: string;
  weight: string;
  qty: number;
  price: number;
  image: string;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: any, selectedWeight: string, qty?: number) => void;
  removeFromCart: (productId: string, weight: string) => void;
  updateQty: (productId: string, weight: string, newQty: number) => void;
  clearCart: () => void;
  cartCount: number;
  subtotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>(() => {
    const savedCart = localStorage.getItem('rk_masale_cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });

  // Sync cart to local storage whenever it changes
  useEffect(() => {
    localStorage.setItem('rk_masale_cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product: any, selectedWeight: string, qty: number = 1) => {
    // Find the price for the selected weight variant
    const weightOption = product.weightOptions.find((opt: any) => opt.label === selectedWeight);
    const itemPrice = weightOption ? weightOption.price : product.basePrice;

    setCart((prevCart) => {
      // Check if item with the same ID AND same weight already exists in the cart
      const existingItemIndex = prevCart.findIndex(
        (item) => item.productId === product._id && item.weight === selectedWeight
      );

      if (existingItemIndex > -1) {
        // Increment quantity
        const updatedCart = [...prevCart];
        updatedCart[existingItemIndex].qty += qty;
        return updatedCart;
      } else {
        // Add new item
        return [
          ...prevCart,
          {
            productId: product._id,
            name: product.name,
            weight: selectedWeight,
            qty,
            price: itemPrice,
            image: product.image,
          },
        ];
      }
    });
  };

  const removeFromCart = (productId: string, weight: string) => {
    setCart((prevCart) =>
      prevCart.filter((item) => !(item.productId === productId && item.weight === weight))
    );
  };

  const updateQty = (productId: string, weight: string, newQty: number) => {
    if (newQty <= 0) {
      removeFromCart(productId, weight);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.productId === productId && item.weight === weight
          ? { ...item, qty: newQty }
          : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  // Computations
  const cartCount = cart.reduce((acc, item) => acc + item.qty, 0);
  const subtotal = cart.reduce((acc, item) => acc + item.price * item.qty, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQty,
        clearCart,
        cartCount,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
