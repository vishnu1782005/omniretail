import { useState, useEffect, useCallback } from 'react';
import { productAPI, inventoryAPI } from '../services/api';
import KpiCard from '../components/shared/KpiCard';
import Modal from '../components/shared/Modal';
import Badge from '../components/shared/Badge';
import toast from 'react-hot-toast';
import { Package, RefreshCw, ArrowLeftRight } from 'lucide-react';
import io from 'socket.io-client';

const socket = io('http://localhost:5001');

const MOCK = [
  { _id:'1', name:'Earbuds Pro X1',  category:'Electronics', variants:[{sku:'EBP-X1-BLK', stock:42, costPrice:980}] },
  { _id:'2', name:'Cotton T-Shirt',  category:'Apparel',     variants:[{sku:'TSH-CTN-M-W', stock:5,  costPrice:350}] },
  { _id:'3', name:'Running Shoes',   category:'Footwear',    variants:[{sku:'RSH-42-GRN', stock:15, costPrice:1400}] },
  { _id:'4', name:'Wireless Charger',category:'Electronics', variants:[{sku:'WCH-15W-WHT', stock:30, costPrice:480}] },
  { _id:'5', name:'Yoga Mat',        category:'Sports',      variants:[{sku:'YGM-6MM-BLU', stock:25, costPrice:580}] },
  { _id:'6', name:'Phone Case',      category:'Accessories', variants:[{sku:'PCS-CLR-15', stock:80, costPrice:80}] },
  { _id:'7', name:'Water Bottle',    category:'Sports',      variants:[{sku:'WBT-1L-BLU', stock:50, costPrice:200}] },
  { _id:'8', name:'USB-C Cable',     category:'Electronics', variants:[{sku:'USBC-2M-BLK', stock:0,  costPrice:120}] },
];

export default function Inventory() {
  const [products, setProducts] = useState(MOCK);
  const [adjModal, setAdjModal]   = useState(false);
  const [transModal, setTransModal] = useState(false);
  const [grnModal, setGrnModal]   = useState(false);
  const [selProduct, setSelProduct] = useState(null);
  const [adjForm, setAdjForm] = useState({ adjustment: '', reason: '' });
  const [transForm, setTransForm] = useState({ from: 'Main Warehouse', to: 'Chennai Store', qty: '' });

  useEffect(() => {
    productAPI.getAll({ limit: 100 })
      .then(r => setProducts(r.data))
      .catch(() => setProducts(MOCK));

    socket.on('stock-adjusted', (data) => {
      setProducts(prev => prev.map(p => p._id === data.productId ? { ...p, variants: p.variants.map(v => v.sku === data.variantSku ? { ...v, stock: data.newStock } : v) } : p));
    });

    return () => socket.off('stock-adjusted');
  }, []);

  const totalStock = products.reduce((s, p) => s + p.variants.reduce((vs, v) => vs + v.stock, 0), 0);
  const totalValue = products.reduce((s, p) => s + p.variants.reduce((vs, v) => vs + v.stock * v.costPrice, 0), 0);
  const lowCount   = products.filter(p => p.variants.some(v => v.stock > 0 && v.stock <= 10)).length;
  const outCount   = products.filter(p => p.variants.every(v => v.stock === 0)).length;

  const openAdj = (p) => { setSelProduct(p); setAdjForm({ adjustment: '', reason: '' }); setAdjModal(true); };

  const doAdj = async () => {
    if (!adjForm.adjustment) { toast.error('Enter adjustment quantity'); return; }
    try {
      await inventoryAPI.adjust({ productId: selProduct._id, variantSku: selProduct.variants[0].sku, adjustment: parseInt(adjForm.adjustment), reason: adjForm.reason });
    } catch {}
    setProducts(ps => ps.map(p => p._id === selProduct._id ? { ...p, variants: p.variants.map((v, i) => i === 0 ? { ...v, stock: Math.max(0, v.stock + parseInt(adjForm.adjustment)) } : v) } : p));
    setAdjModal(false);
    toast.success('Stock adjusted successfully');
  };

  const doTransfer = async () => {
    if (!transForm.qty) { toast.error('Enter quantity'); return; }
    toast.success(`${transForm.qty} units transferred from ${transForm.from} to ${transForm.to}`);
    setTransModal(false);
  };

  const doGRN = () => {
    toast.success('GRN submitted — stock updated');
    setGrnModal(false);
  };

  const getStockBadge = (stock) => {
    if (stock === 0) return <span className="badge badge-red">OUT</span>;
    if (stock <= 10)  return <span className="badge badge-amber">LOW</span>;
    return <span className="badge badge-green">OK</span>;
  };

  return (
    <div className="page-wrap">
      {/* Header */}
      <div className="page-header">
        <h1 className="page-title">Inventory Management</h1>
        <div className="flex gap-2">
          <button className="btn btn-ghost btn-sm" onClick={() => setGrnModal(true)}>+ GRN</button>
          <button className="btn btn-ghost btn-sm" onClick={() => setTransModal(true)}><ArrowLeftRight size={12}/> Transfer</button>
          <button className="btn btn-primary btn-sm" onClick={() => { setSelProduct(null); setAdjModal(true); }}>Adjust Stock</button>
        </div>
      </div>

      <div className="kpi-grid-4 mb-5">
        <KpiCard label="Total SKUs"   value={products.length} accent="blue" />
        <KpiCard label="Total Stock"  value={totalStock.toLocaleString()} note="All locations" />
        <KpiCard label="Stock Value"  value={`₹${(totalValue/100000).toFixed(1)}L`} accent="blue" />
        <KpiCard label="Low Stock"    value={lowCount} note={`${outCount} out of stock`} noteType="down" accent="red" />
      </div>

      <div className="card">
        <div className="card-header">
          <Package size={15} className="text-primary" />
          <span className="card-title">Inventory Ledger</span>
          <button className="btn btn-ghost btn-sm ml-auto">Export</button>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th><th>Category</th><th>SKU</th><th>Warehouse</th>
                <th>Store 1</th><th>Store 2</th><th>Total</th><th>Available</th><th>Status</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => {
                const v = p.variants?.[0] || {};
                const wh = Math.floor(v.stock * 0.6), s1 = Math.floor(v.stock * 0.25), s2 = v.stock - wh - s1;
                return (
                  <tr key={p._id}>
                    <td>{p.name}</td>
                    <td className="text-gray-400">{p.category}</td>
                    <td className="font-mono text-xs text-gray-400">{v.sku}</td>
                    <td className="font-mono">{wh}</td>
                    <td className="font-mono">{s1}</td>
                    <td className="font-mono">{s2}</td>
                    <td className="font-mono font-bold">{v.stock}</td>
                    <td className="font-mono text-primary">{Math.max(0, v.stock - Math.floor(v.stock * 0.1))}</td>
                    <td>{getStockBadge(v.stock)}</td>
                    <td>
                      <button className="btn btn-ghost btn-sm" onClick={() => openAdj(p)}>Adjust</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Adjust Modal */}
      <Modal open={adjModal} onClose={() => setAdjModal(false)} title="Stock Adjustment"
        footer={<><button className="btn btn-ghost btn-sm" onClick={() => setAdjModal(false)}>Cancel</button><button className="btn btn-primary btn-sm" onClick={doAdj}>Apply</button></>}>
        <div className="space-y-3">
          {!selProduct && (
            <div><label className="label">Product</label>
              <select className="select" onChange={e => setSelProduct(products.find(p => p._id === e.target.value))}>
                <option value="">Select product…</option>
                {products.map(p => <option key={p._id} value={p._id}>{p.name} — {p.variants[0]?.stock} units</option>)}
              </select>
            </div>
          )}
          {selProduct && <div className="bg-gray-50 p-3 rounded-lg text-sm"><strong>{selProduct.name}</strong> — Current: <strong>{selProduct.variants[0]?.stock}</strong> units</div>}
          <div><label className="label">Type</label>
            <select className="select"><option>Damage / Write-off</option><option>Cycle Count</option><option>Manual Add</option></select>
          </div>
          <div><label className="label">Quantity (use − for deduction)</label>
            <input className="input" type="number" placeholder="-3 or +10" value={adjForm.adjustment} onChange={e => setAdjForm(p => ({ ...p, adjustment: e.target.value }))} />
          </div>
          <div><label className="label">Reason</label>
            <input className="input" placeholder="Reason for adjustment…" value={adjForm.reason} onChange={e => setAdjForm(p => ({ ...p, reason: e.target.value }))} />
          </div>
        </div>
      </Modal>

      {/* Transfer Modal */}
      <Modal open={transModal} onClose={() => setTransModal(false)} title="Stock Transfer"
        footer={<><button className="btn btn-ghost btn-sm" onClick={() => setTransModal(false)}>Cancel</button><button className="btn btn-primary btn-sm" onClick={doTransfer}>Initiate Transfer</button></>}>
        <div className="space-y-3">
          <div><label className="label">From Location</label>
            <select className="select" value={transForm.from} onChange={e => setTransForm(p => ({ ...p, from: e.target.value }))}>
              <option>Main Warehouse</option><option>Chennai Store</option><option>Velachery Store</option>
            </select>
          </div>
          <div><label className="label">To Location</label>
            <select className="select" value={transForm.to} onChange={e => setTransForm(p => ({ ...p, to: e.target.value }))}>
              <option>Chennai Store</option><option>Velachery Store</option><option>Anna Nagar Store</option>
            </select>
          </div>
          <div><label className="label">Product</label>
            <select className="select">{products.map(p => <option key={p._id}>{p.name} ({p.variants[0]?.sku})</option>)}</select>
          </div>
          <div><label className="label">Quantity</label>
            <input className="input" type="number" min="1" placeholder="Units to transfer" value={transForm.qty} onChange={e => setTransForm(p => ({ ...p, qty: e.target.value }))} />
          </div>
        </div>
      </Modal>

      {/* GRN Modal */}
      <Modal open={grnModal} onClose={() => setGrnModal(false)} title="Goods Receipt Note (GRN)"
        footer={<><button className="btn btn-ghost btn-sm" onClick={() => setGrnModal(false)}>Cancel</button><button className="btn btn-primary btn-sm" onClick={doGRN}>Submit GRN</button></>}>
        <div className="space-y-3">
          <div><label className="label">Purchase Order</label>
            <select className="select"><option>PO-0084 — SoundMax Electronics</option><option>PO-0083 — ComfortWear Textiles</option></select>
          </div>
          <div><label className="label">Received Date</label><input className="input" type="date" defaultValue="2026-03-16" /></div>
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="label mb-2">Items Received</div>
            <div className="flex justify-between items-center text-sm py-2 border-b border-gray-200">
              <span>Earbuds Pro X1 × 50 ordered</span>
              <input className="input w-20 text-xs py-1" type="number" defaultValue="48" />
            </div>
            <div className="flex justify-between items-center text-sm py-2">
              <span>Wireless Charger × 30 ordered</span>
              <input className="input w-20 text-xs py-1" type="number" defaultValue="30" />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
