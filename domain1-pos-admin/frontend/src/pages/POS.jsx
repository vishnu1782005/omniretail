import { useState, useEffect } from 'react';
import { productAPI, transactionAPI, promotionAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';
import Modal from '../components/shared/Modal';
import { Scan, UserPlus, Trash2, Minus, Plus, X } from 'lucide-react';

const CATS = ['All', 'Electronics', 'Apparel', 'Footwear', 'Accessories', 'Sports'];
const EMOJIS = { Electronics: '🎧', Apparel: '👕', Footwear: '👟', Accessories: '📱', Sports: '🧘', default: '📦' };

export default function POS() {
  const [products, setProducts]   = useState([]);
  const [filtered, setFiltered]   = useState([]);
  const [activeCat, setActiveCat] = useState('All');
  const [query, setQuery]         = useState('');
  const [payModal, setPayModal]   = useState(false);
  const [custModal, setCustModal] = useState(false);
  const [custSearch, setCustSearch] = useState('');
  const { cart, dispatch, subtotal, tax, total } = useCart();

  const mockCustomers = [
    { id: '1', name: 'Priya Anand', phone: '98401 23456', loyaltyPoints: 1840, tier: 'Gold' },
    { id: '2', name: 'Rajan Kumar', phone: '94421 34567', loyaltyPoints: 1284, tier: 'Silver' },
    { id: '3', name: 'Meena S',     phone: '80424 56789', loyaltyPoints: 840,  tier: 'Bronze' },
  ];

  useEffect(() => {
    productAPI.getAll({ publishedToPOS: true, limit: 100 })
      .then(r => { setProducts(r.data); setFiltered(r.data); })
      .catch(() => {
        // Mock data if API unavailable
        const mock = [
          { _id: '1', name: 'Earbuds Pro X1', category: 'Electronics', variants: [{ sku: 'EBP-X1-BLK', sellingPrice: 2499, mrp: 2499, stock: 42 }] },
          { _id: '2', name: 'Cotton T-Shirt',  category: 'Apparel',     variants: [{ sku: 'TSH-CTN-M-W', sellingPrice: 999, mrp: 999, stock: 60 }] },
          { _id: '3', name: 'Running Shoes',   category: 'Footwear',    variants: [{ sku: 'RSH-42-GRN', sellingPrice: 3499, mrp: 3499, stock: 15 }] },
          { _id: '4', name: 'Wireless Charger',category: 'Electronics', variants: [{ sku: 'WCH-15W-WHT', sellingPrice: 1299, mrp: 1299, stock: 30 }] },
          { _id: '5', name: 'Yoga Mat',        category: 'Sports',      variants: [{ sku: 'YGM-6MM-BLU', sellingPrice: 1499, mrp: 1499, stock: 25 }] },
          { _id: '6', name: 'Phone Case',      category: 'Accessories', variants: [{ sku: 'PCS-CLR-15', sellingPrice: 299, mrp: 299, stock: 80 }] },
          { _id: '7', name: 'Water Bottle',    category: 'Sports',      variants: [{ sku: 'WBT-1L-BLU', sellingPrice: 599, mrp: 599, stock: 50 }] },
          { _id: '8', name: 'USB-C Cable',     category: 'Electronics', variants: [{ sku: 'USBC-2M-BLK', sellingPrice: 499, mrp: 499, stock: 5 }] },
        ];
        setProducts(mock); setFiltered(mock);
      });
  }, []);

  useEffect(() => {
    let list = products;
    if (activeCat !== 'All') list = list.filter(p => p.category === activeCat);
    if (query) list = list.filter(p => p.name.toLowerCase().includes(query.toLowerCase()));
    setFiltered(list);
  }, [activeCat, query, products]);

  const addToCart = (product) => {
    const v = product.variants[0];
    if (!v || v.stock === 0) { toast.error('Out of stock'); return; }
    dispatch({ type: 'ADD', item: { productId: product._id, productName: product.name, variantSku: v.sku, sellingPrice: v.sellingPrice, mrp: v.mrp, stock: v.stock, category: product.category } });
    toast.success(`${product.name} added`);
  };

  const applyCoupon = async (code) => {
    try {
      const res = await promotionAPI.validate({ code, cartTotal: subtotal, channel: 'pos' });
      dispatch({ type: 'SET_COUPON', coupon: res.data.promo, discount: res.data.discountAmount });
      toast.success(`${code} applied — ₹${res.data.discountAmount} off`);
    } catch (err) {
      // Demo fallback
      if (code === 'FLAT500') { dispatch({ type: 'SET_COUPON', coupon: { code }, discount: 500 }); toast.success('FLAT500 applied'); }
      else if (code === 'SUMMER20') { const d = Math.round(subtotal * 0.2); dispatch({ type: 'SET_COUPON', coupon: { code }, discount: d }); toast.success('SUMMER20 applied'); }
      else toast.error('Invalid coupon code');
    }
  };

  const handlePay = async () => {
    try {
      const lineItems = cart.items.map(i => ({
        productId: i.productId, variantSku: i.variantSku, productName: i.productName,
        quantity: i.qty, unitPrice: i.sellingPrice, tax: Math.round(i.sellingPrice * i.qty * 0.18),
        total: i.sellingPrice * i.qty,
      }));
      await transactionAPI.create({
        lineItems, payments: [{ method: cart.paymentMode, amount: total }],
        customerId: cart.customer?.id, customerName: cart.customer?.name,
        couponCode: cart.coupon?.code,
        subtotal, taxTotal: tax, grandTotal: total,
      });
      dispatch({ type: 'CLEAR' });
      setPayModal(false);
      toast.success('Payment complete! Receipt sent.');
    } catch {
      // Demo mode
      dispatch({ type: 'CLEAR' });
      setPayModal(false);
      toast.success('Payment complete! (Demo mode)');
    }
  };

  return (
    <div className="flex gap-4 p-5 h-full overflow-hidden">
      {/* Left: Products */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Search + scan */}
        <div className="flex gap-2 mb-3">
          <input className="input flex-1" placeholder="Search product or scan barcode…" value={query} onChange={e => setQuery(e.target.value)} />
          <button onClick={() => toast.success('Barcode scanner activated')} className="btn btn-ghost btn-sm gap-1"><Scan size={13} /> Scan</button>
        </div>
        {/* Category tabs */}
        <div className="flex gap-2 mb-3 flex-wrap">
          {CATS.map(c => (
            <button key={c} onClick={() => setActiveCat(c)}
              className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all ${activeCat === c ? 'bg-primary text-white border-primary' : 'bg-white text-gray-500 border-gray-200 hover:border-primary hover:text-primary'}`}>
              {c}
            </button>
          ))}
        </div>
        {/* Product grid */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-2.5">
            {filtered.map(p => {
              const v = p.variants?.[0];
              return (
                <div key={p._id} onClick={() => addToCart(p)}
                  className="bg-white border border-gray-200 rounded-xl p-3 text-center cursor-pointer hover:border-primary hover:shadow-sm transition-all active:scale-95 select-none">
                  <div className="text-2xl mb-2">{EMOJIS[p.category] || EMOJIS.default}</div>
                  <div className="text-xs font-semibold text-gray-800 mb-1 line-clamp-1">{p.name}</div>
                  <div className="text-xs text-gray-400 font-mono mb-1.5">{v?.sku}</div>
                  <div className="text-sm font-bold text-primary">₹{v?.sellingPrice?.toLocaleString()}</div>
                  <div className={`text-[10px] mt-1 ${!v?.stock ? 'text-danger' : v.stock < 10 ? 'text-warning' : 'text-gray-400'}`}>
                    {!v?.stock ? 'Out of stock' : `${v.stock} in stock`}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: Cart */}
      <div className="w-80 shrink-0 flex flex-col bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        {/* Cart header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <span className="text-sm font-bold">🛒 Current Bill</span>
          <div className="flex gap-1.5">
            <button className="btn btn-ghost btn-sm" onClick={() => toast.success('Bill held')}>Hold</button>
            <button className="btn btn-ghost btn-sm text-danger hover:bg-danger/5 border-danger/20" onClick={() => dispatch({ type: 'CLEAR' })}><Trash2 size={11} /></button>
          </div>
        </div>

        {/* Customer chip */}
        <div className="px-3 py-2 border-b border-gray-100">
          <div onClick={() => setCustModal(true)} className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer border text-xs transition-all ${cart.customer ? 'border-success/40 bg-success/5 text-success' : 'border-gray-200 bg-gray-50 text-gray-400 hover:border-primary/40'}`}>
            <UserPlus size={12} />
            <span>{cart.customer ? `${cart.customer.name} · ${cart.customer.loyaltyPoints} pts` : 'Link customer'}</span>
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-3 py-2">
          {cart.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-300 gap-2 py-10">
              <span className="text-3xl">🛒</span><span className="text-xs">Add products to bill</span>
            </div>
          ) : cart.items.map(item => (
            <div key={item.variantSku} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg mb-2 border border-gray-100">
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-gray-800 truncate">{item.productName}</div>
                <div className="text-xs text-primary font-semibold">₹{(item.sellingPrice * item.qty).toLocaleString()}</div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button onClick={() => dispatch({ type: 'QTY', sku: item.variantSku, delta: -1 })} className="w-5 h-5 flex items-center justify-center rounded bg-white border border-gray-200 text-gray-600 hover:bg-primary hover:text-white transition-colors"><Minus size={9} /></button>
                <span className="w-5 text-center text-xs font-bold font-mono">{item.qty}</span>
                <button onClick={() => dispatch({ type: 'QTY', sku: item.variantSku, delta: 1 })} className="w-5 h-5 flex items-center justify-center rounded bg-white border border-gray-200 text-gray-600 hover:bg-primary hover:text-white transition-colors"><Plus size={9} /></button>
                <button onClick={() => dispatch({ type: 'REMOVE', sku: item.variantSku })} className="w-5 h-5 flex items-center justify-center rounded text-gray-300 hover:text-danger transition-colors"><X size={10} /></button>
              </div>
            </div>
          ))}
        </div>

        {/* Totals */}
        <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 text-xs space-y-1">
          <div className="flex justify-between text-gray-500"><span>Subtotal</span><span>₹{subtotal.toLocaleString()}</span></div>
          <div className="flex justify-between text-success"><span>Discount</span><span>−₹{cart.discount.toLocaleString()}</span></div>
          <div className="flex justify-between text-gray-500"><span>GST (18%)</span><span>₹{tax.toLocaleString()}</span></div>
          <div className="flex justify-between font-bold text-sm text-gray-800 pt-1.5 border-t border-gray-200 mt-1.5">
            <span>Total</span><span className="text-primary">₹{total.toLocaleString()}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="p-3 border-t border-gray-100 space-y-2">
          <CouponInput onApply={applyCoupon} />
          <PayModeSelector selected={cart.paymentMode} onChange={m => dispatch({ type: 'SET_PAYMENT', mode: m })} />
          <button onClick={() => cart.items.length ? setPayModal(true) : toast.error('Cart is empty')}
            className="btn btn-primary w-full justify-center py-2.5 text-sm">
            Collect Payment →
          </button>
        </div>
      </div>

      {/* Payment Modal */}
      <Modal open={payModal} onClose={() => setPayModal(false)} title="Confirm Payment"
        footer={<>
          <button className="btn btn-ghost btn-sm" onClick={() => setPayModal(false)}>Cancel</button>
          <button className="btn btn-ghost btn-sm" onClick={() => toast.success('Printing...')}>🖨 Print</button>
          <button className="btn btn-primary btn-sm" onClick={handlePay}>✓ Confirm & Finish</button>
        </>}>
        <div className="text-center py-4">
          <div className="text-4xl mb-3">✅</div>
          <div className="text-3xl font-bold text-primary mb-1">₹{total.toLocaleString()}</div>
          <div className="text-sm text-gray-500">via <strong className="text-gray-700">{cart.paymentMode.toUpperCase()}</strong></div>
          {cart.customer && <div className="text-sm text-gray-500 mt-1">{cart.customer.name}</div>}
        </div>
        <div className="bg-gray-50 rounded-lg p-3 mt-3 space-y-1.5 text-xs">
          <div className="flex justify-between"><span className="text-gray-400">TXN ID</span><span className="font-mono">TXN-{Date.now().toString().slice(-6)}</span></div>
          <div className="flex justify-between"><span className="text-gray-400">Items</span><span>{cart.items.reduce((s, i) => s + i.qty, 0)}</span></div>
          <div className="flex justify-between"><span className="text-gray-400">Loyalty Earned</span><span className="text-success">+{Math.floor(total / 10)} pts</span></div>
        </div>
      </Modal>

      {/* Customer Modal */}
      <Modal open={custModal} onClose={() => setCustModal(false)} title="Link Customer"
        footer={<button className="btn btn-ghost btn-sm" onClick={() => setCustModal(false)}>Close</button>}>
        <input className="input mb-3" placeholder="Search by name or phone…" value={custSearch} onChange={e => setCustSearch(e.target.value)} />
        <div className="space-y-2">
          {mockCustomers.filter(c => !custSearch || c.name.toLowerCase().includes(custSearch.toLowerCase()) || c.phone.includes(custSearch)).map(c => (
            <div key={c.id} onClick={() => { dispatch({ type: 'SET_CUSTOMER', customer: c }); setCustModal(false); toast.success(`${c.name} linked`); }}
              className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200 cursor-pointer hover:border-primary transition-all">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">{c.name[0]}</div>
              <div>
                <div className="text-sm font-semibold">{c.name}</div>
                <div className="text-xs text-gray-400 font-mono">{c.phone} · {c.loyaltyPoints} pts · {c.tier}</div>
              </div>
              <span className="ml-auto text-xs text-primary">Link →</span>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}

function CouponInput({ onApply }) {
  const [val, setVal] = useState('');
  return (
    <div className="flex gap-1.5">
      <input className="input flex-1 text-xs py-1.5" placeholder="Coupon code…" value={val} onChange={e => setVal(e.target.value.toUpperCase())} />
      <button className="btn btn-ghost btn-sm" onClick={() => { if (val) { onApply(val); setVal(''); } }}>Apply</button>
    </div>
  );
}

function PayModeSelector({ selected, onChange }) {
  const modes = [{ id: 'cash', label: '💵 Cash' }, { id: 'upi', label: '📱 UPI' }, { id: 'card', label: '💳 Card' }, { id: 'split', label: '✂ Split' }];
  return (
    <div className="grid grid-cols-4 gap-1">
      {modes.map(m => (
        <button key={m.id} onClick={() => onChange(m.id)}
          className={`py-1.5 text-xs font-semibold rounded-lg border transition-all ${selected === m.id ? 'bg-primary text-white border-primary' : 'bg-white border-gray-200 text-gray-500 hover:border-primary/50'}`}>
          {m.label}
        </button>
      ))}
    </div>
  );
}
