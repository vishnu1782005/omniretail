import { useState } from 'react';
import KpiCard from '../components/shared/KpiCard';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import toast from 'react-hot-toast';

const monthly = [
  { month:'Sep', store:280000, online:120000 }, { month:'Oct', store:310000, online:148000 },
  { month:'Nov', store:420000, online:182000 }, { month:'Dec', store:580000, online:284000 },
  { month:'Jan', store:340000, online:168000 }, { month:'Feb', store:390000, online:195000 },
  { month:'Mar', store:428000, online:210000 },
];
const categoryData = [
  { name:'Electronics', revenue:1420000 }, { name:'Apparel', revenue:1080000 },
  { name:'Footwear', revenue:840000 },     { name:'Sports', revenue:520000 },  { name:'Accessories', revenue:420000 },
];

export default function Reports() {
  const [reportType, setReportType] = useState('Daily Sales Summary');
  const [from, setFrom] = useState('2026-03-01');
  const [to, setTo]     = useState('2026-03-16');
  const [store, setStore] = useState('All Stores');

  return (
    <div className="page-wrap">
      <div className="page-header">
        <h1 className="page-title">Reports & Analytics</h1>
      </div>

      <div className="kpi-grid-4 mb-5">
        <KpiCard label="Revenue MTD"    value="₹42.8L"  note="↑ 18.4% vs last month" noteType="up" accent="blue" />
        <KpiCard label="Gross Margin"   value="38.2%"   note="↑ 2.1pp" noteType="up" accent="green" />
        <KpiCard label="Total Orders"   value="2,184"   note="Store: 1,242 | Online: 942" />
        <KpiCard label="Return Rate"    value="4.2%"    note="↓ 0.8pp improved" noteType="up" accent="red" />
      </div>

      <div className="grid grid-cols-3 gap-4 mb-5">
        {/* Generate Report */}
        <div className="card">
          <div className="card-header"><span className="card-title">Generate Report</span></div>
          <div className="p-4 space-y-3">
            <div><label className="label">Report Type</label>
              <select className="select" value={reportType} onChange={e => setReportType(e.target.value)}>
                {['Daily Sales Summary','Stock Movement','Cashier Performance','GST Report','Profit & Loss','Inventory Turnover','Return Analysis'].map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div><label className="label">From</label><input className="input" type="date" value={from} onChange={e => setFrom(e.target.value)} /></div>
              <div><label className="label">To</label><input className="input" type="date" value={to} onChange={e => setTo(e.target.value)} /></div>
            </div>
            <div><label className="label">Store</label>
              <select className="select" value={store} onChange={e => setStore(e.target.value)}>
                {['All Stores','Chennai T.Nagar','Velachery','Anna Nagar','OMR IT Park'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="flex gap-2 pt-1">
              <button className="btn btn-ghost btn-sm flex-1 justify-center" onClick={() => toast.success('Preview loaded')}>Preview</button>
              <button className="btn btn-primary btn-sm flex-1 justify-center" onClick={() => toast.success('Exported as PDF')}>Export PDF</button>
            </div>
          </div>
        </div>

        {/* Category Performance */}
        <div className="card col-span-2">
          <div className="card-header"><span className="card-title">Category Revenue — MTD</span></div>
          <div className="p-4">
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={categoryData} barSize={32}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/100000).toFixed(1)}L`} />
                <Tooltip formatter={v => [`₹${(v/100000).toFixed(2)}L`, 'Revenue']} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Bar dataKey="revenue" fill="#1d3557" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Monthly trend */}
      <div className="card mb-4">
        <div className="card-header"><span className="card-title">Monthly Revenue — Store vs Online (Last 7 Months)</span></div>
        <div className="p-4">
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/100000).toFixed(1)}L`} />
              <Tooltip formatter={v => [`₹${(v/100000).toFixed(2)}L`]} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="store"  stroke="#1d3557" strokeWidth={2} dot={{ r: 3 }} name="Store" />
              <Line type="monotone" dataKey="online" stroke="#e63946" strokeWidth={2} dot={{ r: 3 }} name="Online" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Store comparison table */}
      <div className="card">
        <div className="card-header"><span className="card-title">Store Performance Comparison — MTD</span></div>
        <div className="table-container">
          <table className="data-table">
            <thead><tr><th>Store</th><th>Revenue</th><th>Transactions</th><th>Avg Bill</th><th>Returns</th><th>Return Rate</th><th>vs Last Month</th></tr></thead>
            <tbody>
              {[
                { store:'Chennai T.Nagar', rev:'₹12.4L', txn:482, avg:'₹2,572', ret:18, rate:'3.7%', vs:'+14.2%', up:true },
                { store:'Velachery',       rev:'₹9.8L',  txn:384, avg:'₹2,552', ret:14, rate:'3.6%', vs:'+8.4%',  up:true },
                { store:'Anna Nagar',      rev:'₹8.2L',  txn:320, avg:'₹2,563', ret:12, rate:'3.8%', vs:'+5.1%',  up:true },
                { store:'OMR IT Park',     rev:'₹5.4L',  txn:218, avg:'₹2,477', ret:9,  rate:'4.1%', vs:'-2.3%',  up:false },
              ].map(r => (
                <tr key={r.store}>
                  <td>{r.store}</td>
                  <td className="font-semibold text-primary">{r.rev}</td>
                  <td className="font-mono">{r.txn}</td>
                  <td>{r.avg}</td>
                  <td className="font-mono">{r.ret}</td>
                  <td className="text-gray-500">{r.rate}</td>
                  <td className={r.up ? 'text-success font-semibold' : 'text-danger font-semibold'}>{r.vs}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
