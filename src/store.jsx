import { createContext, useContext, useEffect, useReducer, useState } from 'react';
import { notifications } from '@mantine/notifications';
import { IconCheck } from '@tabler/icons-react';
import { PRODUCTS } from './data';

const Ctx = createContext(null);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } };

function reducer(items, a) {
  switch (a.type) {
    case 'add': {
      const found = items.some((x) => x.key === a.key);
      return found
        ? items.map((x) => (x.key === a.key ? { ...x, qty: Math.min(99, x.qty + a.qty) } : x))
        : [...items, { key: a.key, id: a.id, variant: a.variant, qty: a.qty }];
    }
    case 'qty': return items.map((x) => (x.key === a.key ? { ...x, qty: Math.max(1, Math.min(99, a.qty)) } : x));
    case 'remove': return items.filter((x) => x.key !== a.key);
    case 'clear': return [];
    default: return items;
  }
}

export function ShopProvider({ children }) {
  const [items, dispatch] = useReducer(reducer, null, () => load('zf-cart', []));
  const [favs, setFavs] = useState(() => load('zf-favs', []));
  const [cartOpen, setCartOpen] = useState(false);
  const [preview, setPreview] = useState(null);
  useEffect(() => save('zf-cart', items), [items]);
  useEffect(() => save('zf-favs', favs), [favs]);
  const toggleFav = (id) => setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
  const count = items.reduce((s, x) => s + x.qty, 0);
  const subtotal = items.reduce((s, x) => s + x.qty * PRODUCTS[x.id][4], 0);
  return (
    <Ctx.Provider value={{ items, dispatch, count, subtotal, favs, toggleFav, cartOpen, setCartOpen, preview, setPreview }}>
      {children}
    </Ctx.Provider>
  );
}

export const useShop = () => useContext(Ctx);

export function useAdd(t, lang) {
  const { dispatch } = useShop();
  return (id, variant = '', qty = 1) => {
    dispatch({ type: 'add', key: `${id}-${variant}`, id, variant, qty });
    notifications.show({ title: t.added, message: PRODUCTS[id][lang === 'pl' ? 2 : 3], color: 'forest', icon: <IconCheck size={16} />, autoClose: 2200 });
  };
}
