import React, { createContext, useState, useContext } from 'react';
import { Product } from '../types/interfaces';

interface CartItem extends Product {
  quantity: number;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void; // <-- 1. DECLARAMOS AQUI PARA O TYPESCRIPT
  clearCart: () => void;
  cartTotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);

  const addToCart = (product: Product) => {
    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex((item) => item.id === product.id);
      if (existingIndex > -1) {
        const newCart = [...prevCart];
        newCart[existingIndex].quantity += 1;
        return newCart;
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  // <-- 2. INSIRA A SUA FUNÇÃO EXATAMENTE AQUI DENTRO DO PROVIDER!
  const removeFromCart = (productId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
  };

  const clearCart = () => setCart([]);

  // O total calcula de forma automática baseando-se no estado atual do carrinho
  const cartTotal = cart.reduce((sum, item) => sum + item.preco * item.quantity, 0);

  return (
    // 3. PASSAMOS A FUNÇÃO AQUI NO VALUE PARA OUTRAS TELAS CONSEGUIREM USAR
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart, cartTotal }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart deve ser usado dentro de um CartProvider');
  return context;
}