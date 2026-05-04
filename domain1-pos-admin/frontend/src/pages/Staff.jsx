import { useState, useEffect } from 'react';
import { staffAPI } from '../services/api';
import KpiCard from '../components/shared/KpiCard';
import Modal from '../components/shared/Modal';
import toast from 'react-hot-toast';

const MOCK_STAFF = [
  { _id:'1', name:'Super Admin',     email:'admin@retailos.com',  role:'super_admin',      storeId:'Chennai T.Nagar', isActive:true,  lastLogin:'Today 9:00 AM' },
  { _id:'2', name:'Priya Sundaram',  email:'priya@retailos.com',  role:'cashier',           storeId:'Chennai T.Nagar', isActive:true,  lastLogin:'Today 10:00 AM' },
  { _id:'3', name:'Rajan Kumar',     email:'rajan@retailos.com',  role:'store_manager',     storeId:'Chennai T.Nagar', isActive:true,  lastLogin:'Today 10:15 AM' },
  { _id:'4', name:'Divya Nair',      email:'divya@retailos.com',  role:'warehouse_staff',   storeId:'Main Warehouse',  isActive:true,  lastLogin:'Today 9:30 AM' },
  { _id:'5', name:'Meena Anand',     email:'meena@retailos.com',  role:'store_manager',     storeId:'Velachery',       isActive:true,  lastLogin:'Today 9:45 AM' },
  { _id:'6', name:'Arjun Patel',     email:'arjun@retailos.com',  role:'cashier',           storeId:'OMR IT Park',     isActive:false, lastLogin:'2 days ago' },
];

const ROLES = ['cashier','store_manager','warehouse_staff','admin','super_admin'];
const STORES = ['Chennai T.Nagar','Velachery','Anna Nagar','OMR IT Park','Main Warehouse'];
const EMPTY = { name:'', email:'', password:'', role:'cashier', storeId:'Chennai T.Nagar' };

export default function Staff() {
  const [staff, setStaff]     = useState(MOCK_STAFF);
  const [modal, setModal]     = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [selS, setSelS]       = useState(null);
  const [form, setForm]       = useState(EMPTY);

  useEffect(() => { staffAPI.getAll().then(r => setStaff(r.data)).catch(() => {}); }, []);

  const f = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const create = async () => {
    try {
      const res = await staffAPI.create(form);
      setStaff(s => [res.data, ...s]);
    } catch {
      setStaff(s => [{ _id: Date.now().toString(), ...form, isActive: true, lastLogin: 'Never' }, ...s]);
    }
    setModal(false);
    toast.success('Staff member created');
  };

  const toggleActive = async (id) => {
    try { await staffAPI.toggle(id); } catch {}
    setStaff(s => s.map(m => m._id === id ? { ...m, isActive: !m.isActive } : m));
    const m = staff.find(x => x._id === id);
    toast.success(`${m.name} ${m.isActive ? 'deactivated' : 'activated'}`);
  };

  const roleLabel = { cashier:'Cashier', store_manager:'Store Manager', warehouse_staff:'Warehouse Staff', admin:'Admin', super_admin:'Super Admin' };
  const roleColor = { cashier:'blue', store_manager:'green', warehouse_staff:'amber', admin:'red', super_admin:'red' };

  return (
    <div className="page-wrap">
      <div className="page-header">
        <h1 className="page-title">Staff & Roles</h1>
        <button className="btn btn-primary btn-sm" onClick={() => { setForm(EMPTY); setModal(true); }}>+ Add Staff</button>
      </div>

      <div className="kpi-grid-3 mb-4">
        <KpiCard label="Total Staff"    value={staff.length} accent="blue" note="Across all stores" />
        <KpiCard label="Active Today"   value={staff.filter(s => s.isActive).length} accent="green" />
        <KpiCard label="Inactive"       value={staff.filter(s => !s.isActive).length} accent="red" />
      </div>

      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Store / Location</th><th>Last Login</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {staff.map(s => (
                <tr key={s._id}>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs shrink-0">{s.name[0]}</div>
                      {s.name}
                    </div>
                  </td>
                  <td className="font-mono text-xs text-gray-400">{s.email}</td>
                  <td><span className={`badge badge-${roleColor[s.role] || 'blue'}`}>{roleLabel[s.role] || s.role}</span></td>
                  <td className="text-gray-500">{s.storeId}</td>
                  <td className="text-xs text-gray-400 font-mono">{s.lastLogin}</td>
                  <td><span className={`badge ${s.isActive ? 'badge-green' : 'badge-red'}`}>{s.isActive ? 'Active' : 'Inactive'}</span></td>
                  <td>
                    <div className="flex gap-1.5">
                      <button className="btn btn-ghost btn-sm" onClick={() => { setSelS(s); setForm({ name:s.name, email:s.email, password:'', role:s.role, storeId:s.storeId||'' }); setEditModal(true); }}>Edit</button>
                      <button className="btn btn-ghost btn-sm" onClick={() => toggleActive(s._id)}>{s.isActive ? 'Deactivate' : 'Activate'}</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title="Add New Staff Member"
        footer={<><button className="btn btn-ghost btn-sm" onClick={() => setModal(false)}>Cancel</button><button className="btn btn-primary btn-sm" onClick={create}>Create Account</button></>}>
        <div className="space-y-3">
          <div><label className="label">Full Name</label><input className="input" value={form.name} onChange={f('name')} /></div>
          <div><label className="label">Email</label><input className="input" type="email" value={form.email} onChange={f('email')} /></div>
          <div><label className="label">Password</label><input className="input" type="password" value={form.password} onChange={f('password')} placeholder="Min 8 characters" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Role</label>
              <select className="select" value={form.role} onChange={f('role')}>
                {ROLES.map(r => <option key={r} value={r}>{roleLabel[r]}</option>)}
              </select>
            </div>
            <div><label className="label">Store / Location</label>
              <select className="select" value={form.storeId} onChange={f('storeId')}>
                {STORES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
        </div>
      </Modal>

      {/* Edit Modal */}
      <Modal open={editModal} onClose={() => setEditModal(false)} title={`Edit: ${selS?.name}`}
        footer={<><button className="btn btn-ghost btn-sm" onClick={() => setEditModal(false)}>Cancel</button><button className="btn btn-primary btn-sm" onClick={async () => { try { await staffAPI.update(selS._id, form); } catch {} setStaff(s => s.map(m => m._id === selS._id ? { ...m, ...form } : m)); setEditModal(false); toast.success('Staff updated'); }}>Save Changes</button></>}>
        <div className="space-y-3">
          <div><label className="label">Full Name</label><input className="input" value={form.name} onChange={f('name')} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Role</label>
              <select className="select" value={form.role} onChange={f('role')}>
                {ROLES.map(r => <option key={r} value={r}>{roleLabel[r]}</option>)}
              </select>
            </div>
            <div><label className="label">Store / Location</label>
              <select className="select" value={form.storeId} onChange={f('storeId')}>
                {STORES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
