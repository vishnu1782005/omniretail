import { useState, useEffect } from 'react';
import io from 'socket.io-client';
import { ecommerceAPI } from '../services/api';
import KpiCard from '../components/shared/KpiCard';
import Modal from '../components/shared/Modal';
import Badge from '../components/shared/Badge';
import toast from 'react-hot-toast';
import { Package, Truck, CheckCircle, XCircle, Clock, AlertTriangle, Edit, Eye } from 'lucide-react';

const statusColors = {
  placed: 'bg-blue-100 text-blue-800',
  confirmed: 'bg-yellow-100 text-yellow-800',
  packed: 'bg-purple-100 text-purple-800',
  shipped: 'bg-indigo-100 text-indigo-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  return_requested: 'bg-orange-100 text-orange-800',
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [statusModal, setStatusModal] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [carrier, setCarrier] = useState('');

  useEffect(() => {
    fetchOrders();
    const socket = io(import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5001');
    socket.on('ecom-activity', (evt) => {
      if (evt.type === 'order_placed' || evt.type === 'order_status_updated') {
        fetchOrders();
      }
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await ecommerceAPI.getOrders();
      setOrders(Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : []));
    } catch (err) {
      toast.error('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async () => {
    try {
      await ecommerceAPI.updateOrderStatus(selectedOrder._id, { status: newStatus, trackingNumber, carrier });
      toast.success('Order status updated');
      setStatusModal(false);
      fetchOrders();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const statusCounts = orders.reduce((acc, order) => {
    const st = order.status || 'unknown';
    acc[st] = (acc[st] || 0) + 1;
    return acc;
  }, {});

  const totalRevenue = orders.reduce((sum, order) => sum + (order.grandTotal || 0), 0);
  const pendingOrders = orders.filter(o => ['placed', 'confirmed', 'packed'].includes(o.status || '')).length;

  if (loading) return <div className="flex items-center justify-center h-64">Loading orders...</div>;

  return (
    <div className="page-wrap">
      <div className="page-header">
        <h1 className="page-title">Order Management</h1>
        <p className="text-sm text-gray-500">Manage e-commerce orders, update statuses, and track fulfillment.</p>
      </div>

      <div className="kpi-grid-4 mb-5">
        <KpiCard label="Total Orders" value={orders.length} icon={<Package size={20} />} />
        <KpiCard label="Total Revenue" value={`₹${totalRevenue.toLocaleString()}`} icon={<CheckCircle size={20} />} />
        <KpiCard label="Pending Orders" value={pendingOrders} icon={<Clock size={20} />} />
        <KpiCard label="Delivered" value={statusCounts.delivered || 0} icon={<Truck size={20} />} />
      </div>

      <div className="grid grid-cols-7 gap-2 mb-5">
        {['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled', 'return_requested'].map(status => (
          <div key={status} className="card text-center">
            <div className="text-lg font-semibold">{statusCounts[status] || 0}</div>
            <div className="text-xs text-gray-500 capitalize">{status.replace('_', ' ')}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">All Orders</span>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Status</th>
                <th>Total</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr key={order._id}>
                  <td className="font-mono text-sm">{order.orderId}</td>
                  <td>{order.customerName}</td>
                  <td>
                    <Badge className={statusColors[order.status || 'unknown'] || 'bg-gray-100 text-gray-800'}>
                      {(order.status || 'unknown').replace('_', ' ')}
                    </Badge>
                  </td>
                  <td className="font-semibold">₹{order.grandTotal}</td>
                  <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div className="flex gap-1">
                      <button
                        onClick={() => {
                          setSelectedOrder(order);
                          setDetailsModalOpen(true);
                        }}
                        className="btn btn-ghost btn-xs"
                        title="View Details"
                      >
                        <Eye size={14} />
                      </button>
                      <button
                        onClick={() => {
                          setSelectedOrder(order);
                          setNewStatus(order.status || 'placed');
                          setTrackingNumber(order.trackingNumber || '');
                          setCarrier(order.carrier || '');
                          setStatusModal(true);
                        }}
                        className="btn btn-ghost btn-xs"
                        title="Update Status"
                      >
                        <Edit size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details Modal */}
      <Modal open={detailsModalOpen} onClose={() => setDetailsModalOpen(false)} title={`Order ${selectedOrder?.orderId}`}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h4 className="font-semibold mb-2">Customer Details</h4>
              <p><strong>Name:</strong> {selectedOrder?.customerName}</p>
              <p><strong>Email:</strong> {selectedOrder?.customerEmail}</p>
              <p><strong>Phone:</strong> {selectedOrder?.customerPhone}</p>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Order Summary</h4>
              <p><strong>Status:</strong> <Badge className={statusColors[selectedOrder?.status || 'unknown'] || 'bg-gray-100 text-gray-800'}>{(selectedOrder?.status || 'unknown').replace('_', ' ')}</Badge></p>
              <p><strong>Total:</strong> ₹{selectedOrder?.grandTotal}</p>
              <p><strong>Payment:</strong> {selectedOrder?.payment?.method}</p>
              {selectedOrder?.trackingNumber && <p><strong>Tracking:</strong> {selectedOrder?.trackingNumber}</p>}
            </div>
          </div>
          <div>
            <h4 className="font-semibold mb-2">Items</h4>
            <div className="space-y-2">
              {selectedOrder?.items?.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center border-b pb-2">
                  <div>
                    <p className="font-medium">{item.productName}</p>
                    <p className="text-sm text-gray-500">Qty: {item.quantity} × ₹{item.unitPrice}</p>
                  </div>
                  <p className="font-semibold">₹{item.total}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Modal>

      {/* Status Update Modal */}
      <Modal open={statusModal} onClose={() => setStatusModal(false)} title="Update Order Status">
        <div className="space-y-4">
          <div>
            <label className="label">New Status</label>
            <select
              className="select"
              value={newStatus}
              onChange={e => setNewStatus(e.target.value)}
            >
              <option value="placed">Placed</option>
              <option value="confirmed">Confirmed</option>
              <option value="packed">Packed</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
              <option value="return_requested">Return Requested</option>
            </select>
          </div>
          {(newStatus === 'shipped' || newStatus === 'delivered') && (
            <>
              <div>
                <label className="label">Tracking Number</label>
                <input
                  type="text"
                  className="input"
                  value={trackingNumber}
                  onChange={e => setTrackingNumber(e.target.value)}
                  placeholder="Enter tracking number"
                />
              </div>
              <div>
                <label className="label">Carrier</label>
                <select
                  className="select"
                  value={carrier}
                  onChange={e => setCarrier(e.target.value)}
                >
                  <option value="">Select carrier</option>
                  <option value="DTDC">DTDC</option>
                  <option value="BlueDart">BlueDart</option>
                  <option value="Delhivery">Delhivery</option>
                  <option value="FedEx">FedEx</option>
                  <option value="Amazon">Amazon</option>
                </select>
              </div>
            </>
          )}
          <div className="flex gap-2 pt-4">
            <button onClick={updateOrderStatus} className="btn btn-primary flex-1">
              Update Status
            </button>
            <button onClick={() => setStatusModal(false)} className="btn btn-ghost flex-1">
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}