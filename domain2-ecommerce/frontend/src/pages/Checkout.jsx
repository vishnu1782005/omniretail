import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderAPI } from '../services/api';
import toast from 'react-hot-toast';
import { MapPin, CreditCard, Store, CheckCircle } from 'lucide-react';

const STEPS = ['Address', 'Delivery', 'Payment', 'Confirm'];

export default function Checkout() {
  const [step, setStep]       = useState(0);
  const [address, setAddress] = useState({ name:'', phone:'', street:'', city:'Chennai', state:'Tamil Nadu', pincode:'' });
  const [fulfillment, setFulfillment] = useState('delivery');
  const [payMethod, setPayMethod]     = useState('upi');
  const [loading, setLoading] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);
  const { cart, subtotal, tax, shipping, total, clear } = useCart();
  const { customer } = useAuth();
  const navigate = useNavigate();

  const a = k => e => setAddress(p => ({ ...p, [k]: e.target.value }));

  const placeOrder = async () => {
    if (!customer) { toast.error('Please login to place an order'); navigate('/auth'); return; }
    setLoading(true);
    try {
      const res = await orderAPI.place({ shippingAddress: address, paymentMethod: payMethod, fulfillmentType: fulfillment });
      setPlacedOrder(res.data);
      clear();
      setStep(4);
      toast.success('Order placed successfully!');
    } catch {
      // Demo mode
      const fakeOrder = { orderId: 'ORD-' + Date.now(), status: 'placed', grandTotal: total, items: cart.items };
      setPlacedOrder(fakeOrder);
      clear();
      setStep(4);
      toast.success('Order placed! (Demo mode)');
    } finally { setLoading(false); }
  };

  // Success screen
  if (step === 4 && placedOrder) return (
    <div className="container-main py-20 text-center max-w-lg">
      <div className="card p-10">
        <CheckCircle size={56} className="text-green-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Order Placed! 🎉</h2>
        <p className="text-gray-500 mb-2">Your order has been placed successfully.</p>
        <div className="bg-gray-50 rounded-xl p-4 mb-6">
          <div className="font-mono font-bold text-brand text-lg">{placedOrder.orderId}</div>
          <div className="text-sm text-gray-500 mt-1">Total: ₹{placedOrder.grandTotal?.toLocaleString()}</div>
          <div className="text-xs text-gray-400 mt-1">Estimated delivery: 2–5 business days</div>
        </div>
        <div className="text-sm text-gray-500 mb-1">+{Math.floor((placedOrder.grandTotal || 0) / 10)} loyalty points earned</div>
        <div className="flex gap-3 mt-6 justify-center">
          <button onClick={() => navigate('/orders')} className="btn btn-brand">View Orders</button>
          <button onClick={() => navigate('/')} className="btn btn-ghost">Continue Shopping</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="container-main py-8 max-w-4xl">
      <h1 className="text-xl font-bold text-gray-800 mb-6">Checkout</h1>

      {/* Stepper */}
      <div className="flex items-center gap-0 mb-8">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center flex-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${i <= step ? 'bg-brand text-white' : 'bg-gray-100 text-gray-400'}`}>{i + 1}</div>
            <div className={`text-xs font-medium ml-2 ${i <= step ? 'text-brand' : 'text-gray-400'}`}>{s}</div>
            {i < STEPS.length - 1 && <div className={`flex-1 h-0.5 mx-3 ${i < step ? 'bg-brand' : 'bg-gray-200'}`}></div>}
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {/* Step 0: Address */}
          {step === 0 && (
            <div className="card p-6">
              <div className="flex items-center gap-2 mb-5"><MapPin size={18} className="text-brand" /><h2 className="font-bold text-gray-800">Delivery Address</h2></div>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="label">Full Name</label><input className="input" value={address.name} onChange={a('name')} placeholder="Your name" /></div>
                  <div><label className="label">Phone</label><input className="input" type="tel" value={address.phone} onChange={a('phone')} placeholder="+91 XXXXX XXXXX" /></div>
                </div>
                <div><label className="label">Street Address</label><input className="input" value={address.street} onChange={a('street')} placeholder="House/flat no., Street, Area" /></div>
                <div className="grid grid-cols-3 gap-4">
                  <div><label className="label">City</label><input className="input" value={address.city} onChange={a('city')} /></div>
                  <div><label className="label">State</label><input className="input" value={address.state} onChange={a('state')} /></div>
                  <div><label className="label">Pincode</label><input className="input" value={address.pincode} onChange={a('pincode')} placeholder="600001" /></div>
                </div>
              </div>
              <button onClick={() => { if (!address.name || !address.phone || !address.street || !address.pincode) { toast.error('Please fill all fields'); return; } setStep(1); }} className="btn btn-brand mt-5 gap-1">Next: Delivery →</button>
            </div>
          )}

          {/* Step 1: Delivery */}
          {step === 1 && (
            <div className="card p-6">
              <div className="flex items-center gap-2 mb-5"><Store size={18} className="text-brand" /><h2 className="font-bold text-gray-800">Fulfillment Method</h2></div>
              <div className="space-y-3">
                {[
                  { val:'delivery', label:'Home Delivery', sub:'Delivered in 2–5 business days', badge: shipping === 0 ? 'FREE' : `₹${shipping}` },
                  { val:'bopis',    label:'Store Pickup (BOPIS)', sub:'Ready in 2–4 hours at your nearest store', badge:'FREE' },
                ].map(opt => (
                  <label key={opt.val} className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${fulfillment === opt.val ? 'border-brand bg-brand/5' : 'border-gray-200 hover:border-gray-300'}`}>
                    <input type="radio" name="fulfillment" value={opt.val} checked={fulfillment === opt.val} onChange={e => setFulfillment(e.target.value)} className="accent-brand" />
                    <div className="flex-1">
                      <div className="font-semibold text-sm">{opt.label}</div>
                      <div className="text-xs text-gray-400">{opt.sub}</div>
                    </div>
                    <span className={`text-xs font-bold ${opt.badge === 'FREE' ? 'text-green-600' : 'text-gray-700'}`}>{opt.badge}</span>
                  </label>
                ))}
              </div>
              <div className="flex gap-3 mt-5">
                <button onClick={() => setStep(0)} className="btn btn-ghost">← Back</button>
                <button onClick={() => setStep(2)} className="btn btn-brand">Next: Payment →</button>
              </div>
            </div>
          )}

          {/* Step 2: Payment */}
          {step === 2 && (
            <div className="card p-6">
              <div className="flex items-center gap-2 mb-5"><CreditCard size={18} className="text-brand" /><h2 className="font-bold text-gray-800">Payment Method</h2></div>
              <div className="space-y-3">
                {[
                  { val:'upi',  label:'UPI Payment',  sub:'PhonePe, GPay, Paytm & more', emoji:'📱' },
                  { val:'card', label:'Debit / Credit Card', sub:'Visa, Mastercard, RuPay', emoji:'💳' },
                  { val:'netbanking', label:'Net Banking', sub:'All major banks supported', emoji:'🏦' },
                  { val:'cod',  label:'Cash on Delivery', sub:'Pay when order is delivered', emoji:'💵' },
                ].map(m => (
                  <label key={m.val} className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${payMethod === m.val ? 'border-brand bg-brand/5' : 'border-gray-200 hover:border-gray-300'}`}>
                    <input type="radio" name="pay" value={m.val} checked={payMethod === m.val} onChange={e => setPayMethod(e.target.value)} className="accent-brand" />
                    <span className="text-xl">{m.emoji}</span>
                    <div><div className="font-semibold text-sm">{m.label}</div><div className="text-xs text-gray-400">{m.sub}</div></div>
                  </label>
                ))}
              </div>
              <div className="flex gap-3 mt-5">
                <button onClick={() => setStep(1)} className="btn btn-ghost">← Back</button>
                <button onClick={() => setStep(3)} className="btn btn-brand">Review Order →</button>
              </div>
            </div>
          )}

          {/* Step 3: Confirm */}
          {step === 3 && (
            <div className="card p-6">
              <h2 className="font-bold text-gray-800 mb-5">Order Review</h2>
              <div className="space-y-3 mb-5">
                {cart.items.map(item => (
                  <div key={item.variantSku} className="flex justify-between text-sm">
                    <span className="text-gray-700">{item.productName} × {item.quantity}</span>
                    <span className="font-semibold">₹{(item.sellingPrice * item.quantity).toLocaleString()}</span>
                  </div>
                ))}
              </div>
              <div className="bg-gray-50 rounded-xl p-4 mb-5 space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-gray-500">Delivering to</span><span className="font-medium">{address.name}, {address.city} - {address.pincode}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Fulfillment</span><span className="font-medium capitalize">{fulfillment === 'bopis' ? 'Store Pickup' : 'Home Delivery'}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Payment</span><span className="font-medium capitalize">{payMethod.toUpperCase()}</span></div>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setStep(2)} className="btn btn-ghost">← Back</button>
                <button onClick={placeOrder} disabled={loading} className="btn btn-brand flex-1 justify-center gap-2 py-2.5 text-base">
                  {loading ? 'Placing Order…' : `Pay ₹${total.toLocaleString()} →`}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Mini Summary */}
        <div className="card p-4 h-fit sticky top-20">
          <h3 className="font-semibold text-gray-800 mb-3 text-sm">Order Summary</h3>
          <div className="space-y-2 text-xs">
            {cart.items.map(i => <div key={i.variantSku} className="flex justify-between"><span className="text-gray-500 truncate max-w-[140px]">{i.productName}</span><span>₹{(i.sellingPrice*i.quantity).toLocaleString()}</span></div>)}
            <div className="border-t border-gray-100 pt-2 space-y-1.5">
              <div className="flex justify-between"><span className="text-gray-400">Subtotal</span><span>₹{subtotal.toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Tax</span><span>₹{tax.toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Shipping</span><span className={shipping === 0 ? 'text-green-600 font-semibold' : ''}>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span></div>
              <div className="flex justify-between font-bold text-sm pt-1 border-t border-gray-100">
                <span>Total</span><span className="text-brand">₹{total.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
