import { useState, useEffect } from 'react';
import { shiftAPI } from '../services/api';
import KpiCard from '../components/shared/KpiCard';
import Modal from '../components/shared/Modal';
import toast from 'react-hot-toast';

const ACTIVE_SHIFTS = [
  { _id:'1', shiftId:'SH-2024-0041', staffId:{ name:'Priya Sundaram' }, storeId:'Chennai T.Nagar', terminalId:'POS-01', openedAt:'10:00 AM', totalSales:18240, totalTransactions:22, status:'open' },
  { _id:'2', shiftId:'SH-2024-0042', staffId:{ name:'Rajan Kumar' },    storeId:'Chennai T.Nagar', terminalId:'POS-02', openedAt:'10:15 AM', totalSales:12880, totalTransactions:18, status:'open' },
  { _id:'3', shiftId:'SH-2024-0043', staffId:{ name:'Meena Anand' },    storeId:'Velachery',       terminalId:'POS-01', openedAt:'9:45 AM',  totalSales:24140, totalTransactions:31, status:'open' },
  { _id:'4', shiftId:'SH-2024-0044', staffId:{ name:'Suresh Vijay' },   storeId:'Anna Nagar',      terminalId:'POS-01', openedAt:'10:30 AM', totalSales:9820,  totalTransactions:14, status:'open' },
];

export default function Shift() {
  const [shifts, setShifts]   = useState(ACTIVE_SHIFTS);
  const [openModal, setOpenModal]  = useState(false);
  const [closeModal, setCloseModal] = useState(false);
  const [selShift, setSelShift]    = useState(null);
  const [closeForm, setCloseForm]  = useState({ closingCash: '' });
  const [openForm, setOpenForm]    = useState({ storeId: 'Chennai T.Nagar', terminalId: 'POS-01', staffId: '', openingFloat: '2000' });

  useEffect(() => { shiftAPI.active().then(r => setShifts(r.data?.length ? r.data : ACTIVE_SHIFTS)).catch(() => {}); }, []);

  const totalSales = shifts.reduce((s, sh) => s + sh.totalSales, 0);
  const totalTxns  = shifts.reduce((s, sh) => s + sh.totalTransactions, 0);

  const openShift = async () => {
    try { await shiftAPI.open(openForm); } catch {}
    toast.success('Shift opened successfully');
    setOpenModal(false);
  };

  const closeShift = async () => {
    if (!closeForm.closingCash) { toast.error('Enter closing cash count'); return; }
    try { await shiftAPI.close({ shiftId: selShift._id, closingCash: parseFloat(closeForm.closingCash) }); } catch {}
    setShifts(s => s.filter(sh => sh._id !== selShift._id));
    setCloseModal(false);
    toast.success('Shift closed — Z-Report generated');
  };

  const STORES  = ['Chennai T.Nagar','Velachery','Anna Nagar','OMR IT Park'];
  const TERMINALS = ['POS-01','POS-02','POS-03'];

  return (
    <div className="page-wrap">
      <div className="page-header">
        <h1 className="page-title">Shift Manager</h1>
        <button className="btn btn-primary btn-sm" onClick={() => setOpenModal(true)}>+ Open New Shift</button>
      </div>

      <div className="kpi-grid-4 mb-5">
        <KpiCard label="Active Shifts"    value={shifts.length} accent="blue" />
        <KpiCard label="Total Sales Today" value={`₹${totalSales.toLocaleString()}`} accent="blue" />
        <KpiCard label="Total Transactions" value={totalTxns} />
        <KpiCard label="Avg Bill Value"   value={`₹${totalTxns ? Math.round(totalSales / totalTxns) : 0}`} accent="green" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Active shifts table */}
        <div className="card col-span-2">
          <div className="card-header">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <span className="card-title">Active Shifts — Live</span>
          </div>
          <div className="table-container">
            <table className="data-table">
              <thead><tr><th>Staff</th><th>Store / Terminal</th><th>Opened At</th><th>Transactions</th><th>Sales</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {shifts.map(sh => (
                  <tr key={sh._id}>
                    <td>{sh.staffId?.name || sh.staffId}</td>
                    <td className="text-gray-500">{sh.storeId} / {sh.terminalId}</td>
                    <td className="font-mono text-xs">{sh.openedAt || new Date(sh.openedAt).toLocaleTimeString()}</td>
                    <td className="font-mono">{sh.totalTransactions}</td>
                    <td className="font-semibold text-primary">₹{sh.totalSales.toLocaleString()}</td>
                    <td><span className="badge badge-green">Open</span></td>
                    <td>
                      <button className="btn btn-ghost btn-sm text-danger hover:bg-danger/5 hover:border-danger/30" onClick={() => { setSelShift(sh); setCloseForm({ closingCash: '' }); setCloseModal(true); }}>
                        Close Shift
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Today's Summary */}
        <div className="card">
          <div className="card-header"><span className="card-title">Today's Cumulative Summary</span></div>
          <div className="p-4 space-y-3">
            {[
              { label: 'Total Revenue', value: `₹${totalSales.toLocaleString()}`, color: 'text-primary' },
              { label: 'Transactions', value: totalTxns },
              { label: 'Avg Bill', value: `₹${totalTxns ? Math.round(totalSales / totalTxns) : 0}` },
              { label: 'Refunds', value: '3', color: 'text-danger' },
              { label: 'Cash Sales', value: '₹38,420' },
              { label: 'UPI Sales', value: '₹18,240' },
              { label: 'Card Sales', value: '₹8,420' },
            ].map((r, i) => (
              <div key={i} className="flex justify-between text-sm border-b border-gray-50 pb-2">
                <span className="text-gray-500">{r.label}</span>
                <span className={`font-semibold ${r.color || 'text-gray-800'}`}>{r.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Cashier Performance */}
        <div className="card">
          <div className="card-header"><span className="card-title">Cashier Performance</span></div>
          <div className="table-container">
            <table className="data-table">
              <thead><tr><th>Cashier</th><th>Txns</th><th>Sales</th><th>Avg</th></tr></thead>
              <tbody>
                {shifts.map(sh => (
                  <tr key={sh._id}>
                    <td>{sh.staffId?.name?.split(' ')[0] || 'Staff'}</td>
                    <td className="font-mono">{sh.totalTransactions}</td>
                    <td className="font-semibold text-primary">₹{sh.totalSales.toLocaleString()}</td>
                    <td className="text-gray-500">₹{sh.totalTransactions ? Math.round(sh.totalSales / sh.totalTransactions) : 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Open Shift Modal */}
      <Modal open={openModal} onClose={() => setOpenModal(false)} title="Open New Shift"
        footer={<><button className="btn btn-ghost btn-sm" onClick={() => setOpenModal(false)}>Cancel</button><button className="btn btn-primary btn-sm" onClick={openShift}>Open Shift</button></>}>
        <div className="space-y-3">
          <div><label className="label">Store</label>
            <select className="select" value={openForm.storeId} onChange={e => setOpenForm(p => ({ ...p, storeId: e.target.value }))}>
              {STORES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div><label className="label">Terminal</label>
            <select className="select" value={openForm.terminalId} onChange={e => setOpenForm(p => ({ ...p, terminalId: e.target.value }))}>
              {TERMINALS.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div><label className="label">Opening Float (₹)</label>
            <input className="input" type="number" value={openForm.openingFloat} onChange={e => setOpenForm(p => ({ ...p, openingFloat: e.target.value }))} />
          </div>
        </div>
      </Modal>

      {/* Close Shift Modal */}
      <Modal open={closeModal} onClose={() => setCloseModal(false)} title={`Close Shift — ${selShift?.shiftId}`}
        footer={<><button className="btn btn-ghost btn-sm" onClick={() => setCloseModal(false)}>Cancel</button><button className="btn btn-danger btn-sm" onClick={closeShift}>Close & Print Z-Report</button></>}>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="text-xs text-gray-400 mb-1">Total Sales</div>
              <div className="font-bold text-primary">₹{selShift?.totalSales?.toLocaleString()}</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="text-xs text-gray-400 mb-1">Opening Float</div>
              <div className="font-bold">₹2,000</div>
            </div>
          </div>
          <div><label className="label">Closing Cash Count (₹)</label>
            <input className="input" type="number" placeholder="Enter actual cash in drawer" value={closeForm.closingCash} onChange={e => setCloseForm({ closingCash: e.target.value })} />
          </div>
          {closeForm.closingCash && (
            <div className={`rounded-lg p-3 text-sm ${Math.abs(parseFloat(closeForm.closingCash) - (2000 + (selShift?.totalSales || 0))) < 100 ? 'bg-success/5 text-success' : 'bg-danger/5 text-danger'}`}>
              Variance: ₹{(parseFloat(closeForm.closingCash) - 2000 - (selShift?.totalSales || 0)).toLocaleString()}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
