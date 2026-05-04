import { useEffect, useState } from 'react';
import { orderAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/shared/Modal';
import toast from 'react-hot-toast';
import { Package } from 'lucide-react';

const MOCK_ORDERS = [
  { _id:'o1', orderId:'ORD-7823', status:'processing', grandTotal:4998,  items:[{productName:'Earbuds Pro X1',quantity:2,unitPrice:2499}], createdAt:'2026-03-16T14:10:00Z', fulfillmentType:'bopis', payment:{method:'upi',status:'paid'} },
  { _id:'o2', orderId:'ORD-7822', status:'shipped',    grandTotal:2499,  items:[{productName:'Earbuds Pro X1',quantity:1,unitPrice:2499}], createdAt:'2026-03-16T11:30:00Z', fulfillmentType:'delivery', trackingNumber:'DLVRY123456', payment:{method:'upi',status:'paid'} },
  { _id:'o3', orderId:'ORD-7821', status:'delivered',  grandTotal:3797,  items:[{productName:'Cotton T-Shirt',quantity:2,unitPrice:999},{productName:'Phone Case',quantity:1,unitPrice:249}], createdAt:'2026-03-15T09:00:00Z', fulfillmentType:'delivery', payment:{method:'card',status:'paid'} },
  { _id:'o4', orderId:'ORD-7820', status:'placed',     grandTotal:1798,  items:[{productName:'Water Bottle 1L',quantity:2,unitPrice:499}], createdAt:'2026-03-14T18:20:00Z', fulfillmentType:'delivery', payment:{method:'cod',status:'pending'} },
  { _id:'o5', orderId:'ORD-7819', status:'cancelled',  grandTotal:999,   items:[{productName:'Cotton T-Shirt',quantity:1,unitPrice:999}], createdAt:'2026-03-13T12:00:00Z', fulfillmentType:'delivery', payment:{method:'upi',status:'refunded'} },
];

const STATUS_STEPS = { placed:0, confirmed:1, processing:2, shipped:3, out_for_delivery:4, delivered:5 };
const STATUS_COLOR = { placed:'badge-blue', confirmed:'badge-blue', processing:'badge-amber', shipped:'badge-brand', out_for_delivery:'badge-amber', delivered:'badge-green', cancelled:'badge-red', return_requested:'badge-red', returned:'badge-gray' };

export default function Orders() {
  const [orders, setOrders]   = useState(MOCK_ORDERS);
  const [selOrder, setSelOrder] = useState(null);
  const [detailModal, setDetailModal] = useState(false);
  const { customer } = useAuth();

  useEffect(() => {
    if (!customer) return;
    orderAPI.getAll().then(r => { if (r.data?.length) setOrders(r.data); }).catch(() => {});
  }, [customer]);

  const cancelOrder = async (orderId) => {
    try { await orderAPI.cancel(orderId); } catch {}
    setOrders(os => os.map(o => o.orderId === orderId ? { ...o, status: 'cancelled' } : o));
    toast.success('Order cancelled');
    setDetailModal(false);
  };

  const requestReturn = async (orderId) => {
    try { await orderAPI.requestReturn(orderId); } catch {}
    setOrders(os => os.map(o => o.orderId === orderId ? { ...o, status: 'return_requested' } : o));
    toast.success('Return requested — pickup will be scheduled');
    setDetailModal(false);
  };

  const openDetail = (order) => { setSelOrder(order); setDetailModal(true); };

  const TIMELINE_STEPS = ['Placed','Confirmed','Processing','Shipped','Out for Delivery','Delivered'];

  return (
    <div className="container-main py-8 max-w-3xl">
      <h1 className="text-xl font-bold text-gray-800 mb-6">My Orders</h1>

      {orders.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <Package size={48} className="mx-auto mb-4 opacity-30" />
          <p className="font-semibold">No orders yet</p>
          <p className="text-sm mt-1">Start shopping to see your orders here</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order._id} className="card p-5 hover:shadow-md transition-shadow cursor-pointer" onClick={() => openDetail(order)}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="font-bold text-brand font-mono text-sm">{order.orderId}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{new Date(order.createdAt).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' })}</div>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <span className={`badge ${STATUS_COLOR[order.status] || 'badge-gray'}`}>{order.status.replace(/_/g,' ').toUpperCase()}</span>
                  <span className="font-bold text-gray-800">₹{order.grandTotal.toLocaleString()}</span>
                </div>
              </div>
              <div className="text-sm text-gray-600 mb-2">
                {order.items.map(i => `${i.productName} × ${i.quantity}`).join(', ')}
              </div>
              <div className="flex items-center justify-between text-xs text-gray-400">
                <span>{order.fulfillmentType === 'bopis' ? '🏪 Store Pickup' : '🚚 Home Delivery'} · {order.payment?.method?.toUpperCase()}</span>
                <span className="text-brand font-semibold">View Details →</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Order Detail Modal */}
      <Modal open={detailModal} onClose={() => setDetailModal(false)} title={`Order: ${selOrder?.orderId}`} width="max-w-2xl"
        footer={
          <div className="flex gap-2">
            <button className="btn btn-ghost btn-sm" onClick={() => setDetailModal(false)}>Close</button>
            {selOrder && ['placed','confirmed'].includes(selOrder.status) && (
              <button className="btn btn-danger btn-sm" onClick={() => cancelOrder(selOrder.orderId)}>Cancel Order</button>
            )}
            {selOrder?.status === 'delivered' && (
              <button className="btn btn-ghost btn-sm border-red-200 text-red-500" onClick={() => requestReturn(selOrder.orderId)}>Request Return</button>
            )}
          </div>
        }>
        {selOrder && (
          <div>
            {/* Status Progress */}
            {!['cancelled','return_requested','returned'].includes(selOrder.status) && (
              <div className="mb-6">
                <div className="flex items-center gap-0">
                  {TIMELINE_STEPS.map((s, i) => {
                    const current = STATUS_STEPS[selOrder.status] || 0;
                    const done = i <= current;
                    return (
                      <div key={s} className="flex items-center flex-1">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${done ? 'bg-brand text-white' : 'bg-gray-100 text-gray-400'}`}>{done ? '✓' : i+1}</div>
                        <div className={`text-[9px] ml-1 ${done ? 'text-brand font-semibold' : 'text-gray-400'}`}>{s}</div>
                        {i < TIMELINE_STEPS.length - 1 && <div className={`flex-1 h-0.5 mx-1 ${i < current ? 'bg-brand' : 'bg-gray-200'}`}></div>}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Items */}
            <div className="mb-4">
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Items Ordered</h4>
              {selOrder.items.map((item, i) => (
                <div key={i} className="flex justify-between text-sm py-2 border-b border-gray-50">
                  <span className="text-gray-700">{item.productName} <span className="text-gray-400">× {item.quantity}</span></span>
                  <span className="font-semibold">₹{((item.total || item.unitPrice * item.quantity) || 0).toLocaleString()}</span>
                </div>
              ))}
            </div>

            {/* Details */}
            <div className="grid grid-cols-2 gap-4 text-sm bg-gray-50 rounded-xl p-4">
              <div><span className="text-xs text-gray-400 block mb-0.5">Order Total</span><span className="font-bold text-brand">₹{selOrder.grandTotal.toLocaleString()}</span></div>
              <div><span className="text-xs text-gray-400 block mb-0.5">Payment</span><span className="font-semibold capitalize">{selOrder.payment?.method?.toUpperCase()} — {selOrder.payment?.status}</span></div>
              <div><span className="text-xs text-gray-400 block mb-0.5">Fulfillment</span><span className="font-semibold">{selOrder.fulfillmentType === 'bopis' ? 'Store Pickup' : 'Home Delivery'}</span></div>
              {selOrder.trackingNumber && <div><span className="text-xs text-gray-400 block mb-0.5">Tracking</span><span className="font-mono font-semibold text-brand">{selOrder.trackingNumber}</span></div>}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
