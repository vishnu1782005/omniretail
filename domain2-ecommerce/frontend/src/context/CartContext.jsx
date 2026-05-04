import { createContext, useContext, useReducer, useEffect } from 'react';
import { cartAPI } from '../services/api';

const CartContext = createContext(null);
const init = { items: [], couponCode: null, discountAmount: 0, loading: false };

function reducer(state, action) {
  switch (action.type) {
    case 'SET':    return { ...state, ...action.cart };
    case 'ADD':    {
      const ex = state.items.find(i => i.variantSku === action.item.variantSku);
      if (ex) return { ...state, items: state.items.map(i => i.variantSku === action.item.variantSku ? { ...i, quantity: i.quantity + 1 } : i) };
      return { ...state, items: [...state.items, { ...action.item, quantity: 1 }] };
    }
    case 'REMOVE': return { ...state, items: state.items.filter(i => i.variantSku !== action.sku) };
    case 'UPDATE': return { ...state, items: state.items.map(i => i.variantSku === action.sku ? { ...i, quantity: action.qty } : i).filter(i => i.quantity > 0) };
    case 'CLEAR':  return { ...init };
    default:       return state;
  }
}

export function CartProvider({ children }) {
  const [cart, dispatch] = useReducer(reducer, init);

  const subtotal = cart.items.reduce((s, i) => s + i.sellingPrice * i.quantity, 0);
  const tax = Math.round((subtotal - cart.discountAmount) * 0.18);
  const shipping = subtotal >= 999 ? 0 : 49;
  const total = subtotal - cart.discountAmount + tax + shipping;
  const itemCount = cart.items.reduce((s, i) => s + i.quantity, 0);

  const add = async (item) => {
    dispatch({ type: 'ADD', item });
    try { await cartAPI.add({ productId: item.productId, variantSku: item.variantSku, quantity: 1 }); } catch {}
  };
  const remove = async (sku) => {
    dispatch({ type: 'REMOVE', sku });
    try { await cartAPI.remove(sku); } catch {}
  };
  const update = async (sku, qty) => {
    dispatch({ type: 'UPDATE', sku, qty });
    try { await cartAPI.update({ variantSku: sku, quantity: qty }); } catch {}
  };
  const clear = async () => {
    dispatch({ type: 'CLEAR' });
    try { await cartAPI.clear(); } catch {}
  };

  return (
    <CartContext.Provider value={{ cart, dispatch, add, remove, update, clear, subtotal, tax, shipping, total, itemCount }}>
      {children}
    </CartContext.Provider>
  );
}
export const useCart = () => useContext(CartContext);
