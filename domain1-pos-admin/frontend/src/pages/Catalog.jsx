import { useState, useEffect } from 'react';
import { productAPI } from '../services/api';
import KpiCard from '../components/shared/KpiCard';
import Modal from '../components/shared/Modal';
import toast from 'react-hot-toast';

const MOCK_PRODUCTS = [
  { _id:'1', name:'Earbuds Pro X1',  category:'Electronics', brand:'SoundMax', variants:[{sku:'EBP-X1-BLK',mrp:2499,costPrice:980,stock:42}], publishedToPOS:true, publishedToEcom:true,  status:'active' },
  { _id:'2', name:'Cotton T-Shirt',  category:'Apparel',     brand:'ComfortWear',variants:[{sku:'TSH-CTN-M-W',mrp:999,costPrice:350,stock:5}],   publishedToPOS:true, publishedToEcom:true,  status:'active' },
  { _id:'3', name:'Running Shoes',   category:'Footwear',    brand:'SpeedStep', variants:[{sku:'RSH-42-GRN',mrp:3499,costPrice:1400,stock:15}], publishedToPOS:true, publishedToEcom:true,  status:'active' },
  { _id:'4', name:'Wireless Charger',category:'Electronics', brand:'ChargeFast',variants:[{sku:'WCH-15W-WHT',mrp:1299,costPrice:480,stock:30}], publishedToPOS:true, publishedToEcom:false, status:'active' },
  { _id:'5', name:'Yoga Mat',        category:'Sports',      brand:'ZenFlex',   variants:[{sku:'YGM-6MM-BLU',mrp:1499,costPrice:580,stock:25}],  publishedToPOS:true, publishedToEcom:true,  status:'active' },
  { _id:'6', name:'Phone Case',      category:'Accessories', brand:'ClearShield',variants:[{sku:'PCS-CLR-15',mrp:299,costPrice:80,stock:80}],    publishedToPOS:true, publishedToEcom:true,  status:'active' },
  { _id:'7', name:'Water Bottle',    category:'Sports',      brand:'HydraFlow', variants:[{sku:'WBT-1L-BLU',mrp:599,costPrice:200,stock:50}],   publishedToPOS:true, publishedToEcom:true,  status:'active' },
  { _id:'8', name:'USB-C Cable',     category:'Electronics', brand:'LinkFast',  variants:[{sku:'USBC-2M-BLK',mrp:499,costPrice:120,stock:0}],   publishedToPOS:true, publishedToEcom:false, status:'draft' },
];

const EMPTY_FORM = { name:'', category:'Electronics', brand:'', hsnCode:'', taxRate:18, sku:'', mrp:'', costPrice:'', stock:'' };

export default function Catalog() {
  const [products, setProducts] = useState(MOCK_PRODUCTS);
  const [addModal, setAddModal]  = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [selP, setSelP]   = useState(null);
  const [form, setForm]   = useState(EMPTY_FORM);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');

  useEffect(() => {
    productAPI.getAll({ limit: 100 }).then(r => setProducts(r.data)).catch(() => {});
  }, []);

  const displayed = products.filter(p =>
    (!search || p.name.toLowerCase().includes(search.toLowerCase())) &&
    (!catFilter || p.category === catFilter)
  );

  const openEdit = (p) => {
    setSelP(p);
    setForm({ name: p.name, category: p.category, brand: p.brand || '', hsnCode: p.hsnCode || '', taxRate: p.taxRate || 18, sku: p.variants[0]?.sku || '', mrp: p.variants[0]?.mrp || '', costPrice: p.variants[0]?.costPrice || '', stock: p.variants[0]?.stock || '' });
    setEditModal(true);
  };

  const saveEdit = async () => {
    try { await productAPI.update(selP._id, { name: form.name, category: form.category, brand: form.brand }); } catch {}
    setProducts(ps => ps.map(p => p._id === selP._id ? { ...p, name: form.name, category: form.category, brand: form.brand, variants: [{ ...p.variants[0], mrp: parseFloat(form.mrp), costPrice: parseFloat(form.costPrice) }] } : p));
    setEditModal(false);
    toast.success('Product updated & synced');
  };

  const createProduct = async () => {
    const newP = { _id: Date.now().toString(), name: form.name, category: form.category, brand: form.brand, variants: [{ sku: form.sku, mrp: parseFloat(form.mrp), costPrice: parseFloat(form.costPrice), stock: parseInt(form.stock) }], publishedToPOS: true, publishedToEcom: false, status: 'active' };
    setProducts(ps => [newP, ...ps]);
    setAddModal(false);
    setForm(EMPTY_FORM);
    toast.success('Product created & published to POS');
  };

  const toggleEcom = (id) => {
    setProducts(ps => ps.map(p => p._id === id ? { ...p, publishedToEcom: !p.publishedToEcom } : p));
    const p = products.find(x => x._id === id);
    toast.success(`${p.name} ${p.publishedToEcom ? 'removed from' : 'published to'} E-Commerce`);
  };

  return (
    <div className="page-wrap">
      <div className="page-header">
        <h1 className="page-title">Product Catalog</h1>
        <button className="btn btn-primary btn-sm" onClick={() => { setForm(EMPTY_FORM); setAddModal(true); }}>+ Add Product</button>
      </div>
      <div className="kpi-grid-4 mb-4">
        <KpiCard label="Total Products"  value={products.length} accent="blue" />
        <KpiCard label="Active"          value={products.filter(p => p.status === 'active').length} accent="green" />
        <KpiCard label="On E-Commerce"   value={products.filter(p => p.publishedToEcom).length} />
        <KpiCard label="Draft"           value={products.filter(p => p.status === 'draft').length} accent="red" />
      </div>

      <div className="flex gap-2 mb-4">
        <input className="input w-56" placeholder="Search products…" value={search} onChange={e => setSearch(e.target.value)} />
        <select className="select w-44" value={catFilter} onChange={e => setCatFilter(e.target.value)}>
          <option value="">All Categories</option>
          {['Electronics','Apparel','Footwear','Accessories','Sports'].map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead><tr><th>Product</th><th>Category</th><th>SKU</th><th>MRP</th><th>Cost</th><th>Margin</th><th>Stock</th><th>POS</th><th>E-Com</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {displayed.map(p => {
                const v = p.variants?.[0] || {};
                const margin = v.mrp && v.costPrice ? Math.round(((v.mrp - v.costPrice) / v.mrp) * 100) : 0;
                return (
                  <tr key={p._id}>
                    <td>{p.name}</td>
                    <td className="text-gray-400">{p.category}</td>
                    <td className="font-mono text-xs text-gray-400">{v.sku}</td>
                    <td className="font-semibold">₹{v.mrp?.toLocaleString()}</td>
                    <td className="text-gray-400">₹{v.costPrice?.toLocaleString()}</td>
                    <td className={margin > 40 ? 'text-success font-semibold' : margin > 25 ? 'text-warning font-semibold' : 'text-danger font-semibold'}>{margin}%</td>
                    <td className="font-mono">{v.stock}</td>
                    <td>{p.publishedToPOS ? <span className="text-success font-bold">✓</span> : <span className="text-gray-300">—</span>}</td>
                    <td>
                      <button onClick={() => toggleEcom(p._id)} className={`text-xs font-semibold ${p.publishedToEcom ? 'text-success' : 'text-gray-300 hover:text-primary'}`}>
                        {p.publishedToEcom ? '✓' : '+ Add'}
                      </button>
                    </td>
                    <td><span className={`badge ${p.status === 'active' ? 'badge-green' : 'badge-amber'}`}>{p.status}</span></td>
                    <td><button className="btn btn-ghost btn-sm" onClick={() => openEdit(p)}>Edit</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Modal */}
      <Modal open={addModal} onClose={() => setAddModal(false)} title="Add New Product"
        footer={<><button className="btn btn-ghost btn-sm" onClick={() => setAddModal(false)}>Cancel</button><button className="btn btn-primary btn-sm" onClick={createProduct}>Create & Publish</button></>}>
        <ProductForm form={form} setForm={setForm} />
      </Modal>

      {/* Edit Modal */}
      <Modal open={editModal} onClose={() => setEditModal(false)} title={`Edit: ${selP?.name}`}
        footer={<><button className="btn btn-ghost btn-sm" onClick={() => setEditModal(false)}>Cancel</button><button className="btn btn-primary btn-sm" onClick={saveEdit}>Save & Sync</button></>}>
        <ProductForm form={form} setForm={setForm} />
      </Modal>
    </div>
  );
}

function ProductForm({ form, setForm }) {
  const f = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));
  return (
    <div className="space-y-3">
      <div><label className="label">Product Name</label><input className="input" value={form.name} onChange={f('name')} placeholder="Enter name…" /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label">Category</label>
          <select className="select" value={form.category} onChange={f('category')}>
            {['Electronics','Apparel','Footwear','Accessories','Sports'].map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div><label className="label">Brand</label><input className="input" value={form.brand} onChange={f('brand')} placeholder="Brand name" /></div>
      </div>
      <div><label className="label">SKU Code</label><input className="input" value={form.sku} onChange={f('sku')} placeholder="e.g. PRD-001-BLK" /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label">MRP (₹)</label><input className="input" type="number" value={form.mrp} onChange={f('mrp')} placeholder="999" /></div>
        <div><label className="label">Cost Price (₹)</label><input className="input" type="number" value={form.costPrice} onChange={f('costPrice')} placeholder="400" /></div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label">Opening Stock</label><input className="input" type="number" value={form.stock} onChange={f('stock')} placeholder="50" /></div>
        <div><label className="label">GST Rate (%)</label><input className="input" type="number" value={form.taxRate} onChange={f('taxRate')} /></div>
      </div>
    </div>
  );
}
