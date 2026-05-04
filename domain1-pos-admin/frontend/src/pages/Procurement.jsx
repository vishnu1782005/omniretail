import { useState, useEffect } from 'react';
import { vendorAPI } from '../services/api';
import KpiCard from '../components/shared/KpiCard';
import Modal from '../components/shared/Modal';
import toast from 'react-hot-toast';
import { Truck } from 'lucide-react';

const MOCK_POS = [
  { _id:'1', poNumber:'PO-0084', vendorName:'SoundMax Electronics',  skuCount:4, totalValue:196000, orderDate:'12 Mar 2026', expectedDate:'18 Mar 2026', status:'pending' },
  { _id:'2', poNumber:'PO-0083', vendorName:'ComfortWear Textiles',  skuCount:8, totalValue:84000,  orderDate:'10 Mar 2026', expectedDate:'17 Mar 2026', status:'pending' },
  { _id:'3', poNumber:'PO-0082', vendorName:'SpeedStep Footwear',    skuCount:6, totalValue:168000, orderDate:'8 Mar 2026',  expectedDate:'15 Mar 2026', status:'approved' },
  { _id:'4', poNumber:'PO-0081', vendorName:'HydraFlow Sports',      skuCount:3, totalValue:40000,  orderDate:'5 Mar 2026',  expectedDate:'12 Mar 2026', status:'approved' },
  { _id:'5', poNumber:'PO-0080', vendorName:'LinkFast Cables',       skuCount:2, totalValue:24000,  orderDate:'1 Mar 2026',  expectedDate:'8 Mar 2026',  status:'cancelled' },
  { _id:'6', poNumber:'PO-0079', vendorName:'ZenFlex Sports',        skuCount:5, totalValue:58000,  orderDate:'28 Feb 2026', expectedDate:'7 Mar 2026',  status:'received' },
];

const MOCK_VENDORS = [
  { _id:'1', name:'SoundMax Electronics',  contactPerson:'Raj Kumar',    phone:'9840100001', categories:['Electronics'], rating:4 },
  { _id:'2', name:'ComfortWear Textiles',  contactPerson:'Priya Singh',  phone:'9840100002', categories:['Apparel'],     rating:5 },
  { _id:'3', name:'SpeedStep Footwear',    contactPerson:'Arun Nair',    phone:'9840100003', categories:['Footwear'],    rating:4 },
  { _id:'4', name:'HydraFlow Sports',      contactPerson:'Divya Mehta',  phone:'9840100004', categories:['Sports'],      rating:3 },
  { _id:'5', name:'ZenFlex Sports',        contactPerson:'Suresh Iyer',  phone:'9840100005', categories:['Sports'],      rating:4 },
];

export default function Procurement() {
  const [tab, setTab]           = useState('po');
  const [pos, setPOs]           = useState(MOCK_POS);
  const [vendors, setVendors]   = useState(MOCK_VENDORS);
  const [poModal, setPOModal]   = useState(false);
  const [vendorModal, setVendorModal] = useState(false);
  const [grnModal, setGrnModal] = useState(false);
  const [selPO, setSelPO]       = useState(null);
  const [poForm, setPOForm]     = useState({ vendorId:'', expectedDate:'', sku:'', qty:'', unitCost:'' });
  const [vForm, setVForm]       = useState({ name:'', contactPerson:'', phone:'', email:'', gstNumber:'', categories:'' });

  useEffect(() => {
    vendorAPI.getAllPOs().then(r => setPOs(r.data)).catch(() => {});
    vendorAPI.getAll().then(r => setVendors(r.data)).catch(() => {});
  }, []);

  const statusColor = { pending:'amber', approved:'blue', received:'green', cancelled:'red' };

  const createPO = () => {
    const newPO = {
      _id: Date.now().toString(),
      poNumber: 'PO-' + Date.now().toString().slice(-4),
      vendorName: vendors.find(v => v._id === poForm.vendorId)?.name || 'Unknown Vendor',
      skuCount: 1, totalValue: parseInt(poForm.qty || 0) * parseInt(poForm.unitCost || 0),
      orderDate: new Date().toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' }),
      expectedDate: poForm.expectedDate,
      status: 'pending',
    };
    setPOs(p => [newPO, ...p]);
    setPOModal(false);
    toast.success('Purchase Order created & sent to vendor');
  };

  const receivePO = (po) => { setSelPO(po); setGrnModal(true); };

  const doReceive = () => {
    setPOs(ps => ps.map(p => p._id === selPO._id ? { ...p, status: 'received' } : p));
    setGrnModal(false);
    toast.success('GRN submitted — inventory updated');
  };

  const approvePO = (id) => {
    setPOs(ps => ps.map(p => p._id === id ? { ...p, status: 'approved' } : p));
    toast.success('PO approved');
  };

  const addVendor = () => {
    setVendors(v => [{ _id: Date.now().toString(), ...vForm, categories: vForm.categories.split(',').map(c => c.trim()), rating: 3 }, ...v]);
    setVendorModal(false);
    toast.success('Vendor added');
  };

  return (
    <div className="page-wrap">
      <div className="page-header">
        <h1 className="page-title">Procurement & Vendors</h1>
        <div className="flex gap-2">
          {tab === 'po'      && <button className="btn btn-primary btn-sm" onClick={() => setPOModal(true)}>+ Create PO</button>}
          {tab === 'vendors' && <button className="btn btn-primary btn-sm" onClick={() => setVendorModal(true)}>+ Add Vendor</button>}
        </div>
      </div>

      <div className="kpi-grid-4 mb-4">
        <KpiCard label="Open POs"       value={pos.filter(p => p.status === 'pending').length}  accent="blue" />
        <KpiCard label="Approved POs"   value={pos.filter(p => p.status === 'approved').length} accent="green" />
        <KpiCard label="Active Vendors" value={vendors.length} />
        <KpiCard label="Overdue"        value={pos.filter(p => p.status === 'pending').length}  accent="red" note="Past expected date" />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-lg p-1 w-fit mb-4">
        {[['po','Purchase Orders'],['vendors','Vendors']].map(([k,l]) => (
          <button key={k} onClick={() => setTab(k)}
            className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-all ${tab === k ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>{l}</button>
        ))}
      </div>

      {tab === 'po' && (
        <div className="card">
          <div className="table-container">
            <table className="data-table">
              <thead><tr><th>PO Number</th><th>Vendor</th><th>SKUs</th><th>Value</th><th>Order Date</th><th>Expected</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {pos.map(po => (
                  <tr key={po._id}>
                    <td className="font-mono text-primary text-xs">{po.poNumber}</td>
                    <td>{po.vendorName}</td>
                    <td className="font-mono">{po.skuCount}</td>
                    <td className="font-semibold">₹{po.totalValue.toLocaleString()}</td>
                    <td className="text-gray-400 text-xs">{po.orderDate}</td>
                    <td className="text-gray-400 text-xs">{po.expectedDate}</td>
                    <td><span className={`badge badge-${statusColor[po.status] || 'blue'}`}>{po.status}</span></td>
                    <td>
                      <div className="flex gap-1.5">
                        {po.status === 'pending'  && <button className="btn btn-ghost btn-sm" onClick={() => approvePO(po._id)}>Approve</button>}
                        {po.status === 'approved' && <button className="btn btn-success btn-sm" onClick={() => receivePO(po)}>Receive GRN</button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'vendors' && (
        <div className="card">
          <div className="table-container">
            <table className="data-table">
              <thead><tr><th>Vendor Name</th><th>Contact Person</th><th>Phone</th><th>Categories</th><th>Rating</th><th>Actions</th></tr></thead>
              <tbody>
                {vendors.map(v => (
                  <tr key={v._id}>
                    <td>{v.name}</td>
                    <td className="text-gray-500">{v.contactPerson}</td>
                    <td className="font-mono text-xs">{v.phone}</td>
                    <td>{(v.categories || []).map(c => <span key={c} className="badge badge-blue mr-1">{c}</span>)}</td>
                    <td>{'★'.repeat(v.rating)}{'☆'.repeat(5 - v.rating)}</td>
                    <td><button className="btn btn-ghost btn-sm">Edit</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create PO Modal */}
      <Modal open={poModal} onClose={() => setPOModal(false)} title="Create Purchase Order"
        footer={<><button className="btn btn-ghost btn-sm" onClick={() => setPOModal(false)}>Cancel</button><button className="btn btn-primary btn-sm" onClick={createPO}>Create PO</button></>}>
        <div className="space-y-3">
          <div><label className="label">Vendor</label>
            <select className="select" value={poForm.vendorId} onChange={e => setPOForm(p => ({ ...p, vendorId: e.target.value }))}>
              <option value="">Select vendor…</option>
              {vendors.map(v => <option key={v._id} value={v._id}>{v.name}</option>)}
            </select>
          </div>
          <div><label className="label">Expected Delivery Date</label>
            <input className="input" type="date" value={poForm.expectedDate} onChange={e => setPOForm(p => ({ ...p, expectedDate: e.target.value }))} />
          </div>
          <div className="bg-gray-50 rounded-lg p-3 space-y-2">
            <div className="label">PO Items</div>
            <div className="grid grid-cols-3 gap-2">
              <div><label className="label">SKU</label><input className="input" placeholder="SKU code" value={poForm.sku} onChange={e => setPOForm(p => ({ ...p, sku: e.target.value }))} /></div>
              <div><label className="label">Qty</label><input className="input" type="number" placeholder="50" value={poForm.qty} onChange={e => setPOForm(p => ({ ...p, qty: e.target.value }))} /></div>
              <div><label className="label">Unit Cost</label><input className="input" type="number" placeholder="980" value={poForm.unitCost} onChange={e => setPOForm(p => ({ ...p, unitCost: e.target.value }))} /></div>
            </div>
          </div>
          {poForm.qty && poForm.unitCost && (
            <div className="bg-primary/5 rounded-lg p-3 text-sm">
              <span className="text-gray-500">Total PO Value: </span>
              <span className="font-bold text-primary">₹{(parseInt(poForm.qty || 0) * parseInt(poForm.unitCost || 0)).toLocaleString()}</span>
            </div>
          )}
        </div>
      </Modal>

      {/* GRN Modal */}
      <Modal open={grnModal} onClose={() => setGrnModal(false)} title={`Receive GRN — ${selPO?.poNumber}`}
        footer={<><button className="btn btn-ghost btn-sm" onClick={() => setGrnModal(false)}>Cancel</button><button className="btn btn-success btn-sm" onClick={doReceive}>Submit GRN & Update Stock</button></>}>
        <div className="space-y-3">
          <div className="bg-gray-50 rounded-lg p-3 text-sm">
            <div className="font-semibold mb-1">{selPO?.vendorName}</div>
            <div className="text-gray-500">Expected: {selPO?.expectedDate}</div>
          </div>
          <div><label className="label">Received Date</label><input className="input" type="date" defaultValue={new Date().toISOString().split('T')[0]} /></div>
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="label mb-2">Items Received</div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                <span>Earbuds Pro X1 (EBP-X1-BLK) — Ordered: 50</span>
                <input className="input w-20 text-xs py-1" type="number" defaultValue="48" />
              </div>
              <div className="flex justify-between items-center">
                <span>Wireless Charger (WCH-15W) — Ordered: 30</span>
                <input className="input w-20 text-xs py-1" type="number" defaultValue="30" />
              </div>
            </div>
          </div>
        </div>
      </Modal>

      {/* Add Vendor Modal */}
      <Modal open={vendorModal} onClose={() => setVendorModal(false)} title="Add New Vendor"
        footer={<><button className="btn btn-ghost btn-sm" onClick={() => setVendorModal(false)}>Cancel</button><button className="btn btn-primary btn-sm" onClick={addVendor}>Add Vendor</button></>}>
        <div className="space-y-3">
          <div><label className="label">Vendor Name</label><input className="input" value={vForm.name} onChange={e => setVForm(p => ({ ...p, name: e.target.value }))} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Contact Person</label><input className="input" value={vForm.contactPerson} onChange={e => setVForm(p => ({ ...p, contactPerson: e.target.value }))} /></div>
            <div><label className="label">Phone</label><input className="input" type="tel" value={vForm.phone} onChange={e => setVForm(p => ({ ...p, phone: e.target.value }))} /></div>
          </div>
          <div><label className="label">GST Number</label><input className="input" value={vForm.gstNumber} onChange={e => setVForm(p => ({ ...p, gstNumber: e.target.value }))} /></div>
          <div><label className="label">Categories (comma separated)</label><input className="input" value={vForm.categories} onChange={e => setVForm(p => ({ ...p, categories: e.target.value }))} placeholder="Electronics, Accessories" /></div>
        </div>
      </Modal>
    </div>
  );
}
