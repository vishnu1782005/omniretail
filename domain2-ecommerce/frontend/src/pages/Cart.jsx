import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { promotionAPI } from '../services/api';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

const EMOJIS = { Electronics:'🎧', Apparel:'👕', Footwear:'👟', Accessories:'🕶', Sports:'🧘', default:'📦' };

export default function Cart() {
  const { cart, remove, update, subtotal, tax, shipping, total, itemCount } = useCart();
  const [coupon, setCoupon]     = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [discount, setDiscount] = useState(0);
  const navigate = useNavigate();

  const applyCoupon = async () => {
    if (!coupon.trim()) return;
    try {
      const res = await promotionAPI.validate({ code: coupon.toUpperCase(), cartTotal: subtotal, channel: 'ecom' });
      setAppliedCoupon(res.data.promo.code);
      setDiscount(res.data.discountAmount);
      toast.success(`${coupon.toUpperCase()} applied — ₹${res.data.discountAmount} off`);
    } catch {
      // Demo fallback
      const code = coupon.toUpperCase();
      if (code === 'SUMMER20') { const d = Math.round(subtotal * 0.2); setAppliedCoupon(code); setDiscount(d); toast.success(`SUMMER20 applied — ₹${d} off`); }
      else if (code === 'FLAT500') { const d = Math.min(500, subtotal); setAppliedCoupon(code); setDiscount(d); toast.success(`FLAT500 applied — ₹${d} off`); }
      else if (code === 'FIRST15') { const d = Math.min(Math.round(subtotal * 0.15), 500); setAppliedCoupon(code); setDiscount(d); toast.success(`FIRST15 applied — ₹${d} off`); }
      else toast.error('Invalid or expired coupon code');
    }
  };

  if (cart.items.length === 0) return (
    <div className="container-main py-20 text-center">
      <div className="text-6xl mb-6">🛒</div>
      <h2 className="text-2xl font-bold text-gray-800 mb-3">Your cart is empty</h2>
      <p className="text-gray-400 mb-8">Looks like you haven't added anything yet.</p>
      <Link to="/products" className="btn btn-brand btn-lg gap-2"><ShoppingBag size={18} /> Start Shopping</Link>
    </div>
  );

  const finalTotal = total - discount;

  return (
    <div className="container-main py-8">
      <h1 className="text-xl font-bold text-gray-800 mb-6">Shopping Cart ({itemCount} items)</h1>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-3">
          {cart.items.map(item => (
            <div key={item.variantSku} className="card p-4 flex gap-4 items-start">
              <div className="w-20 h-20 bg-gray-50 rounded-xl flex items-center justify-center text-3xl shrink-0 border border-gray-100">
                {EMOJIS.default}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-800 mb-0.5">{item.productName}</h3>
                <div className="text-xs text-gray-400 font-mono mb-2">{item.variantSku}</div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-lg text-gray-800">₹{item.sellingPrice.toLocaleString()}</span>
                  {item.mrp > item.sellingPrice && <span className="text-sm text-gray-400 line-through">₹{item.mrp.toLocaleString()}</span>}
                </div>
              </div>
              <div className="flex flex-col items-end gap-3 shrink-0">
                <div className="flex items-center gap-2 border border-gray-200 rounded-lg p-1">
                  <button onClick={() => update(item.variantSku, item.quantity - 1)} className="w-7 h-7 flex items-center justify-center rounded hover:bg-gray-100 transition-colors"><Minus size={13} /></button>
                  <span className="w-8 text-center text-sm font-bold font-mono">{item.quantity}</span>
                  <button onClick={() => update(item.variantSku, item.quantity + 1)} className="w-7 h-7 flex items-center justify-center rounded hover:bg-gray-100 transition-colors"><Plus size={13} /></button>
                </div>
                <div className="font-bold text-brand">₹{(item.sellingPrice * item.quantity).toLocaleString()}</div>
                <button onClick={() => { remove(item.variantSku); toast.success('Removed from cart'); }} className="text-red-400 hover:text-red-600 transition-colors"><Trash2 size={15} /></button>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="space-y-4">
          {/* Coupon */}
          <div className="card p-4">
            <h3 className="font-semibold text-gray-800 mb-3 text-sm">Apply Coupon</h3>
            {appliedCoupon ? (
              <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                <span className="text-green-700 text-sm font-semibold font-mono">{appliedCoupon} — ₹{discount} off</span>
                <button onClick={() => { setAppliedCoupon(null); setDiscount(0); setCoupon(''); }} className="text-green-600 hover:text-red-500"><Trash2 size={13} /></button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input className="input flex-1 text-sm" placeholder="Enter coupon code" value={coupon} onChange={e => setCoupon(e.target.value.toUpperCase())} onKeyDown={e => e.key === 'Enter' && applyCoupon()} />
                <button className="btn btn-ghost btn-sm" onClick={applyCoupon}>Apply</button>
              </div>
            )}
            <div className="flex flex-wrap gap-2 mt-3">
              {['SUMMER20','FLAT500','FIRST15'].map(c => (
                <button key={c} onClick={() => { setCoupon(c); }} className="text-xs text-brand border border-brand/30 px-2 py-0.5 rounded-full hover:bg-brand/5">{c}</button>
              ))}
            </div>
          </div>

          {/* Summary */}
          <div className="card p-4">
            <h3 className="font-semibold text-gray-800 mb-4 text-sm">Order Summary</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Subtotal ({itemCount} items)</span><span>₹{subtotal.toLocaleString()}</span></div>
              {discount > 0 && <div className="flex justify-between text-green-600"><span>Coupon Discount</span><span>−₹{discount.toLocaleString()}</span></div>}
              <div className="flex justify-between"><span className="text-gray-500">GST (18%)</span><span>₹{tax.toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Shipping</span><span className={shipping === 0 ? 'text-green-600 font-semibold' : ''}>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span></div>
              {shipping === 0 && <div className="text-xs text-green-600 bg-green-50 rounded-lg px-2 py-1">🎉 You saved ₹49 on shipping!</div>}
              <div className="border-t border-gray-100 pt-2.5 flex justify-between font-bold text-base">
                <span>Total</span>
                <span className="text-brand">₹{finalTotal.toLocaleString()}</span>
              </div>
            </div>
            <button onClick={() => navigate('/checkout')} className="btn btn-brand w-full justify-center mt-4 gap-2 py-3 text-base">
              Proceed to Checkout <ArrowRight size={16} />
            </button>
            <Link to="/products" className="block text-center text-xs text-gray-400 mt-3 hover:text-brand">Continue Shopping</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
