import { useEffect, useState } from 'react';
import io from 'socket.io-client';
import toast from 'react-hot-toast';
import KpiCard from '../components/shared/KpiCard';
import { Clock, Activity, Users, ShoppingBag } from 'lucide-react';

const socket = io('http://localhost:5001');

export default function Analytics() {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({ totalOrders: 0, statusCounts: {}, activeUsers: 0 });
  const [feed, setFeed] = useState([]);

  const fetchData = async () => {
    try {
      const [overviewResp, ordersResp] = await Promise.all([
        fetch('/api/ecommerce/analytics').then(r => r.json()),
        fetch('/api/ecommerce/orders').then(r => r.json()),
      ]);

      if (overviewResp.success) setStats(overviewResp.data);
      if (ordersResp.success) setOrders(ordersResp.data.slice(0, 20));
    } catch (err) {
      toast.error('Could not fetch e-commerce analytics');
    } finally { setLoading(false); }
  };

  useEffect(() => {
    fetchData();

    socket.on('connect', () => toast.success('Real-time connection established'));
    socket.on('ecom-activity', evt => {
      setFeed(prev => [{ ...evt, id: Date.now() }, ...prev].slice(0, 30));
      if (evt.type === 'order_placed' || evt.type === 'order_status_updated') {
        fetchData();
      }
    });

    return () => {
      socket.off('connect');
      socket.off('ecom-activity');
    };
  }, []);

  const statuses = ['placed','confirmed','packed','shipped','delivered','cancelled','return_requested'];

  return (
    <div className="page-wrap">
      <div className="page-header">
        <h1 className="page-title">E-Commerce Behavior & Order Status</h1>
        <p className="text-sm text-gray-500">Realtime activity from connected e-commerce domain, with order status and user behavior insights.</p>
      </div>

      <div className="kpi-grid-4 mb-5">
        <KpiCard label="Total Orders" value={stats.totalOrders ?? '--'} icon={<ShoppingBag size={20} />} />
        <KpiCard label="Active Users (30m)" value={stats.activeUsers ?? '--'} icon={<Users size={20} />} />
        <KpiCard label="Recent Activities" value={feed.length} icon={<Activity size={20} />} />
        <KpiCard label="Last Update" value={new Date().toLocaleTimeString()} icon={<Clock size={20} />} />
      </div>

      <div className="grid grid-cols-3 gap-4 mb-5">
        {statuses.map(status => (
          <div key={status} className="card">
            <div className="card-header"><span className="card-title">{status.replace('_', ' ').toUpperCase()}</span></div>
            <div className="p-4 text-2xl font-semibold">{stats.statusCounts?.[status] ?? 0}</div>
          </div>
        ))}
      </div>

      <div className="card mb-4">
        <div className="card-header"><span className="card-title">Latest E-Commerce Activities</span></div>
        <div className="p-4 space-y-2 text-sm">
          {feed.length === 0 && <p className="text-gray-500">No activities yet.</p>}
          {feed.map(evt => (
            <div key={evt.id} className="border rounded p-2 bg-white/75">
              <strong>{evt.type}</strong> {evt.orderId ? `Order ${evt.orderId}` : ''} {evt.customer ? `by ${evt.customer}` : ''}
              <div className="text-gray-500 text-xs">{new Date(evt.createdAt || Date.now()).toLocaleString()}</div>
              {evt.status && <div className="mt-1 text-xs">Status: {evt.status}</div>}
              {evt.total != null && <div className="text-xs">Total: ₹{evt.total}</div>}
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-header"><span className="card-title">Recent Order List (top 20)</span></div>
        <div className="table-container">
          <table className="data-table">
            <thead><tr><th>Order</th><th>Customer</th><th>Status</th><th>Total</th><th>Date</th></tr></thead>
            <tbody>
              {orders.map(o => (
                <tr key={o._id}>
                  <td>{o.orderId}</td>
                  <td>{o.customerName}</td>
                  <td>{o.status}</td>
                  <td>₹{o.grandTotal}</td>
                  <td>{new Date(o.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
