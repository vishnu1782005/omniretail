import { useState, useEffect } from 'react';
import { promotionAPI } from '../services/api';
import KpiCard from '../components/shared/KpiCard';
import Modal from '../components/shared/Modal';
import toast from 'react-hot-toast';

const MOCK = [
  { _id:'1', name:'SUMMER20 — Season Sale', code:'SUMMER20', type:'percentage', discountValue:20, minOrderAmount:500, applicableChannels:['pos','ecom'], startDate:'2026-03-01', endDate:'2026-04-30', usedCount:1042, usageLimit:2000, isActive:true },
  { _id:'2', name:'FLAT500 — Electronics',  code:'FLAT500',  type:'fixed',      discountValue:500,minOrderAmount:2000,applicableChannels:['pos','ecom'], startDate:'2026-03-01', endDate:'2026-03-31', usedCount:184,  usageLimit:300,  isActive:true },
  { _id:'3', name:'FIRST15 — New Customer', code:'FIRST15',  type:'percentage', discountValue:15, minOrderAmount:300, applicableChannels:['ecom'],       startDate:'2026-01-01', endDate:'2026-12-31', usedCount:284,  usageLimit:500,  isActive:true },
  { _id:'4', name:'BOPIS10 — Store Pickup', code:'BOPIS10',  type:'percentage', discountValue:10, minOrderAmount:0,   applicableChannels:['ecom'],       startDate:'2026-03-01', endDate:'2026-06-30', usedCount:42,   usageLimit:1000, isActive:true },
  { _id:'5', name:'HOLI30 — Festival',      code:'HOLI30',   type:'percentage', discountValue:30, minOrderAmount:500, applicableChannels:['pos','ecom'], startDate:'2026-03-10', endDate:'2026-03-17', usedCount:384,  usageLimit:384,  isActive:false },
];

const EMPTY = { name:'', code:'', type:'percentage', discountValue:'', minOrderAmount:'', maxDiscount:'', usageLimit:'', channels:['pos','ecom'], startDate:'', endDate:'' };

export default function Promotions() {
  const [promos, setPromos] = useState(MOCK);
  const [modal, setModal]   = useState(false);
  const [form, setForm]     = useState(EMPTY);

  useEffect(() => { promotionAPI.getAll().then(r => setPromos(r.data)).catch(() => {}); }, []);

  const f = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const create = () => {
    const newP = { _id: Date.now().toString(), ...form, discountValue: parseFloat(form.discountValue), usedCount: 0, applicableChannels: form.channels, isActive: true };
    setPromos(p => [newP, ...p]);
    setModal(false);
    toast.success('Promotion created & activated on all channels');
  };

  const toggle = async (id) => {
    try { await promotionAPI.toggle(id); } catch {}
    setPromos(ps => ps.map(p => p._id === id ? { ...p, isActive: !p.isActive } : p));
    const p = promos.find(x => x._id === id);
    toast.success(`${p.name} ${p.isActive ? 'paused' : 'activated'}`);
  };

  const typeLabel = { percentage:'% Off', fixed:'Fixed ₹', bogo:'Buy X Get Y', points_multiplier:'Points ×', free_shipping:'Free Ship' };

  return (
    <div className="page-wrap">
      <div className="page-header">
        <h1 className="page-title">Promotions & Offers</h1>
        <button className="btn btn-primary btn-sm" onClick={() => { setForm(EMPTY); setModal(true); }}>+ Create Promotion</button>
      </div>

      <div className="kpi-grid-4 mb-4">
        <KpiCard label="Active Promos"      value={promos.filter(p => p.isActive).length} accent="blue" />
        <KpiCard label="Total Redemptions"  value={promos.reduce((s,p) => s+p.usedCount, 0).toLocaleString()} accent="green" note="All time" />
        <KpiCard label="Discount Given MTD" value="₹84K" accent="red" />
        <KpiCard label="Revenue Lift"       value="₹4.2L" accent="blue" note="Promo attributed" />
      </div>

      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead><tr><th>Name</th><th>Code</th><th>Type</th><th>Discount</th><th>Channels</th><th>Used</th><th>Limit</th><th>Ends</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {promos.map(p => (
                <tr key={p._id}>
                  <td className="max-w-[180px] truncate">{p.name}</td>
                  <td><span className="font-mono text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">{p.code}</span></td>
                  <td className="text-gray-400 text-xs">{typeLabel[p.type] || p.type}</td>
                  <td className="font-semibold text-primary">{p.type === 'percentage' ? `${p.discountValue}%` : `₹${p.discountValue}`}</td>
                  <td>
                    <div className="flex gap-1">
                      {(p.applicableChannels || []).map(c => <span key={c} className={`badge ${c === 'pos' ? 'badge-blue' : 'badge-green'} text-[10px]`}>{c.toUpperCase()}</span>)}
                    </div>
                  </td>
                  <td className="font-mono">{p.usedCount.toLocaleString()}</td>
                  <td className="font-mono text-gray-400">{p.usageLimit ? p.usageLimit.toLocaleString() : '∞'}</td>
                  <td className="text-xs text-gray-400">{p.endDate ? new Date(p.endDate).toLocaleDateString('en-IN',{day:'2-digit',month:'short'}) : p.endDate}</td>
                  <td><span className={`badge ${p.isActive ? 'badge-green' : 'badge-red'}`}>{p.isActive ? 'Active' : 'Paused'}</span></td>
                  <td>
                    <button className="btn btn-ghost btn-sm" onClick={() => toggle(p._id)}>{p.isActive ? 'Pause' : 'Activate'}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title="Create New Promotion"
        footer={<><button className="btn btn-ghost btn-sm" onClick={() => setModal(false)}>Cancel</button><button className="btn btn-primary btn-sm" onClick={create}>Create & Activate</button></>}>
        <div className="space-y-3">
          <div><label className="label">Promotion Name</label><input className="input" value={form.name} onChange={f('name')} placeholder="e.g. Summer Sale 2026" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Coupon Code</label><input className="input font-mono" value={form.code} onChange={e => setForm(p => ({ ...p, code: e.target.value.toUpperCase() }))} placeholder="SALE20" /></div>
            <div><label className="label">Type</label>
              <select className="select" value={form.type} onChange={f('type')}>
                <option value="percentage">Percentage Off</option>
                <option value="fixed">Fixed Amount Off</option>
                <option value="bogo">Buy X Get Y</option>
                <option value="free_shipping">Free Shipping</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Discount Value</label><input className="input" type="number" value={form.discountValue} onChange={f('discountValue')} placeholder="20 or 500" /></div>
            <div><label className="label">Min Order Amount (₹)</label><input className="input" type="number" value={form.minOrderAmount} onChange={f('minOrderAmount')} placeholder="500" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Start Date</label><input className="input" type="date" value={form.startDate} onChange={f('startDate')} /></div>
            <div><label className="label">End Date</label><input className="input" type="date" value={form.endDate} onChange={f('endDate')} /></div>
          </div>
          <div><label className="label">Usage Limit (blank = unlimited)</label><input className="input" type="number" value={form.usageLimit} onChange={f('usageLimit')} placeholder="Leave blank for unlimited" /></div>
          <div>
            <label className="label">Applicable Channels</label>
            <div className="flex gap-3 mt-1">
              {['pos','ecom'].map(c => (
                <label key={c} className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" checked={form.channels.includes(c)} onChange={e => setForm(p => ({ ...p, channels: e.target.checked ? [...p.channels, c] : p.channels.filter(x => x !== c) }))} className="accent-primary" />
                  {c === 'pos' ? 'POS / Store' : 'E-Commerce'}
                </label>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
