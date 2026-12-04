import { useMemo, useReducer, type ReactNode } from "react";
import { CartContext, type CartItem, type CartProduct } from "./cartContext";

type Action =
  | { type: "ADD"; product: CartProduct }
  | { type: "UPDATE"; id: string; quantity: number }
  | { type: "REMOVE"; id: string }
  | { type: "CLEAR" };

function reducer(items: CartItem[], action: Action): CartItem[] {
  if (action.type === "ADD") {
    const existing = items.find((item) => item.id === action.product.id);
    return existing
      ? items.map((item) =>
          item.id === action.product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        )
      : [...items, { ...action.product, quantity: 1 }];
  }
  if (action.type === "UPDATE")
    return action.quantity > 0
      ? items.map((item) =>
          item.id === action.id ? { ...item, quantity: action.quantity } : item,
        )
      : items.filter((item) => item.id !== action.id);
  if (action.type === "REMOVE")
    return items.filter((item) => item.id !== action.id);
  return [];
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, dispatch] = useReducer(reducer, []);
  const value = useMemo(
    () => ({
      items,
      itemCount: items.reduce((total, item) => total + item.quantity, 0),
      subtotal: items.reduce(
        (total, item) => total + item.price * item.quantity,
        0,
      ),
      addItem: (product: CartProduct) => dispatch({ type: "ADD", product }),
      updateQuantity: (id: string, quantity: number) =>
        dispatch({ type: "UPDATE", id, quantity }),
      removeItem: (id: string) => dispatch({ type: "REMOVE", id }),
      clearCart: () => dispatch({ type: "CLEAR" }),
    }),
    [items],
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
