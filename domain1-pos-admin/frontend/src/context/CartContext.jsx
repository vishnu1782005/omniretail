import { createContext, useContext, useReducer } from 'react';

const CartContext = createContext(null);

const init = { items: [], customer: null, coupon: null, discount: 0, paymentMode: 'cash' };

function reducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const ex = state.items.find(i => i.variantSku === action.item.variantSku);
      if (ex) return { ...state, items: state.items.map(i => i.variantSku === action.item.variantSku ? { ...i, qty: i.qty + 1 } : i) };
      return { ...state, items: [...state.items, { ...action.item, qty: 1 }] };
    }
    case 'REMOVE': return { ...state, items: state.items.filter(i => i.variantSku !== action.sku) };
    case 'QTY': return { ...state, items: state.items.map(i => i.variantSku === action.sku ? { ...i, qty: Math.max(1, i.qty + action.delta) } : i) };
    case 'CLEAR': return { ...init };
    case 'SET_CUSTOMER': return { ...state, customer: action.customer };
    case 'SET_COUPON': return { ...state, coupon: action.coupon, discount: action.discount };
    case 'SET_PAYMENT': return { ...state, paymentMode: action.mode };
    default: return state;
  }
}

export function CartProvider({ children }) {
  const [cart, dispatch] = useReducer(reducer, init);

  const subtotal = cart.items.reduce((s, i) => s + i.sellingPrice * i.qty, 0);
  const tax = Math.round((subtotal - cart.discount) * 0.18);
  const total = subtotal - cart.discount + tax;

  return (
    <CartContext.Provider value={{ cart, dispatch, subtotal, tax, total }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
