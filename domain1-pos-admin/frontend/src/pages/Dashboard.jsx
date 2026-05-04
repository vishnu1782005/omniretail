import { useEffect, useState } from 'react';
import { transactionAPI, inventoryAPI, productAPI } from '../services/api';
import KpiCard from '../components/shared/KpiCard';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { TrendingUp, AlertTriangle, Package } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [lowStock, setLowStock] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Mock weekly chart data
  const chartData = [
    { day: 'Mon', revenue: 42000 }, { day: 'Tue', revenue: 38000 },
    { day: 'Wed', revenue: 51000 }, { day: 'Thu', revenue: 48000 },
    { day: 'Fri', revenue: 62000 }, { day: 'Sat', revenue: 84000 }, { day: 'Sun', revenue: 72000 },
  ];

  const storePerf = [
    { name: 'Chennai T.Nagar', revenue: 24400, pct: 80 },
    { name: 'Velachery',       revenue: 18820, pct: 62 },
    { name: 'Anna Nagar',      revenue: 12240, pct: 40 },
    { name: 'OMR IT Park',     revenue: 9820,  pct: 32 },
  ];

  useEffect(() => {
    const load = async () => {
      try {
        const [s, ls] = await Promise.all([
          transactionAPI.stats().catch(() => ({ data: { today: { totalRevenue: 65280, totalTransactions: 127 }, weekChart: [] } })),
          inventoryAPI.lowStock(10).catch(() => ({ data: [] })),
        ]);
        setStats(s.data);
        setLowStock(ls.data.slice(0, 5));
      } finally { setLoading(false); }
    };
    load();
  }, []);

  if (loading) return <div className="page-wrap flex items-center justify-center text-gray-400 text-sm">Loading dashboard…</div>;

  const today = stats?.today || {};

  return (
    <div className="page-wrap">
      {/* KPIs */}
      <div className="kpi-grid-4">
        <KpiCard label="Today's Revenue"  value={`₹${(today.totalRevenue || 65280).toLocaleString()}`}  note="↑ 8.4% vs yesterday" noteType="up"  accent="blue" />
        <KpiCard label="Transactions"      value={today.totalTransactions || 127} note="Avg bill ₹514" accent="blue" />
        <KpiCard label="Items Sold"        value="384"   note="↑ 12% vs yesterday" noteType="up"  accent="green" />
        <KpiCard label="Refunds Today"     value="3"     note="₹2,180 total"       noteType="down" accent="red" />
      </div>

      <div className="grid grid-cols-3 gap-4 mb-5">
        {/* Revenue Chart */}
        <div className="col-span-2 card">
          <div className="card-header"><TrendingUp size={15} className="text-primary" /><span className="card-title">Revenue — Last 7 Days</span></div>
          <div className="p-4">
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={chartData} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}K`} />
                <Tooltip formatter={v => [`₹${v.toLocaleString()}`, 'Revenue']} contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }} />
                <Bar dataKey="revenue" fill="#1d3557" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Alerts */}
        <div className="card">
          <div className="card-header"><AlertTriangle size={15} className="text-warning" /><span className="card-title">Alerts</span></div>
          <div className="p-4 space-y-3">
            {[
              { color: 'bg-danger', title: 'Low Stock: T-Shirt M', desc: 'Only 5 units left', time: '5 min ago' },
              { color: 'bg-warning', title: 'PO Pending Approval', desc: 'PO-0084 from SoundMax', time: '20 min ago' },
              { color: 'bg-success', title: 'Inventory Synced', desc: 'All 4 stores updated', time: '1 hr ago' },
            ].map((a, i) => (
              <div key={i} className="flex gap-2.5">
                <div className={`w-2 h-2 rounded-full ${a.color} mt-1.5 shrink-0`}></div>
                <div>
                  <div className="text-xs font-semibold text-gray-800">{a.title}</div>
                  <div className="text-xs text-gray-500">{a.desc}</div>
                  <div className="text-[10px] text-gray-300 font-mono mt-0.5">{a.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Top Products */}
        <div className="card">
          <div className="card-header"><span className="card-title">Top Products Today</span></div>
          <div className="table-container">
            <table className="data-table">
              <thead><tr><th>Product</th><th>Units</th><th>Revenue</th></tr></thead>
              <tbody>
                {[['Earbuds Pro X1',18,'₹44,982'],['Cotton T-Shirt',42,'₹41,958'],['Running Shoes',11,'₹38,489'],['Phone Case',67,'₹20,099']].map(([n,u,r]) => (
                  <tr key={n}><td>{n}</td><td className="font-mono">{u}</td><td className="text-primary font-semibold">{r}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Store Performance */}
        <div className="card">
          <div className="card-header"><span className="card-title">Store Performance</span></div>
          <div className="p-4 space-y-3">
            {storePerf.map(s => (
              <div key={s.name}>
                <div className="flex justify-between text-xs mb-1"><span>{s.name}</span><span className="text-primary font-semibold">₹{s.revenue.toLocaleString()}</span></div>
                <div className="h-1.5 bg-gray-100 rounded-full"><div className="h-full bg-primary rounded-full" style={{ width: `${s.pct}%` }}></div></div>
              </div>
            ))}
          </div>
        </div>

        {/* Stock Alerts */}
        <div className="card">
          <div className="card-header"><Package size={15} className="text-danger" /><span className="card-title">Stock Alerts</span></div>
          <div className="table-container">
            <table className="data-table">
              <thead><tr><th>Product</th><th>Qty</th><th>Status</th></tr></thead>
              <tbody>
                {[['T-Shirt M/White', 5, 'low'],['Earbuds Pro', 3, 'low'],['USB-C Cable', 0, 'out'],['Running Shoes 42', 2, 'low'],['Yoga Mat', 8, 'ok']].map(([n, q, s]) => (
                  <tr key={n}>
                    <td>{n}</td>
                    <td className="font-mono">{q}</td>
                    <td><span className={`badge ${s === 'out' ? 'badge-red' : s === 'low' ? 'badge-amber' : 'badge-green'}`}>{s.toUpperCase()}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
