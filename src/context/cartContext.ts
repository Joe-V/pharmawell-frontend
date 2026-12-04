import { createContext } from "react";

export type CartProduct = {
  id: string;
  name: string;
  details: string;
  price: number;
  shade: string;
};

export type CartItem = CartProduct & { quantity: number };

export type CartContextValue = {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  addItem: (product: CartProduct) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
};

export const CartContext = createContext<CartContextValue | undefined>(
  undefined,
);
