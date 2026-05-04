import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { customerAPI } from '../services/api';
import Modal from '../components/shared/Modal';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Package, MapPin, Star, LogOut } from 'lucide-react';

export default function Profile() {
  const { customer, logout, setCustomer } = useAuth();
  const [editModal, setEditModal] = useState(false);
  const [addrModal, setAddrModal] = useState(false);
  const [form, setForm]           = useState({ name: customer?.name || '', phone: customer?.phone || '' });
  const [addrForm, setAddrForm]   = useState({ label:'Home', name:'', phone:'', street:'', city:'', state:'Tamil Nadu', pincode:'', isDefault:true });

  if (!customer) return (
    <div className="container-main py-20 text-center">
      <p className="text-gray-500 mb-4">Please login to view your profile</p>
      <Link to="/auth" className="btn btn-brand">Sign In</Link>
    </div>
  );

  const saveProfile = async () => {
    try { const res = await customerAPI.updateProfile(form); setCustomer(res.customer); } catch {}
    toast.success('Profile updated');
    setEditModal(false);
  };

  const saveAddress = async () => {
    try { await customerAPI.addAddress(addrForm); } catch {}
    toast.success('Address saved');
    setAddrModal(false);
  };

  const tierColor = { Gold:'text-amber-500 bg-amber-50', Silver:'text-gray-500 bg-gray-100', Bronze:'text-orange-600 bg-orange-50' };

  return (
    <div className="container-main py-8 max-w-3xl">
      <h1 className="text-xl font-bold text-gray-800 mb-6">My Profile</h1>

      <div className="grid md:grid-cols-3 gap-4">
        {/* Profile Card */}
        <div className="card p-5 text-center">
          <div className="w-16 h-16 rounded-full bg-brand/10 flex items-center justify-center text-brand font-bold text-2xl mx-auto mb-3">{customer.name[0]}</div>
          <h2 className="font-bold text-gray-800">{customer.name}</h2>
          <p className="text-xs text-gray-400 font-mono mt-0.5">{customer.email}</p>
          <p className="text-xs text-gray-400 font-mono">{customer.phone}</p>
          <span className={`inline-block mt-2 px-3 py-0.5 rounded-full text-xs font-bold ${tierColor[customer.loyaltyTier] || 'text-gray-500 bg-gray-100'}`}>
            {customer.loyaltyTier === 'Gold' ? '🥇' : customer.loyaltyTier === 'Silver' ? '🥈' : '🥉'} {customer.loyaltyTier} Member
          </span>
          <button onClick={() => setEditModal(true)} className="btn btn-ghost btn-sm w-full mt-4">Edit Profile</button>
        </div>

        {/* Stats */}
        <div className="md:col-span-2 grid grid-cols-2 gap-3">
          {[
            { icon: Package, label:'Total Orders', value: customer.totalOrders || 0 },
            { icon: Star,    label:'Loyalty Points', value: (customer.loyaltyPoints || 0).toLocaleString() },
            { icon: MapPin,  label:'Total Spend', value: `₹${(customer.totalSpend || 0).toLocaleString()}` },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="card p-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-brand/10 rounded-lg flex items-center justify-center"><Icon size={18} className="text-brand" /></div>
              <div><div className="text-xs text-gray-400">{label}</div><div className="font-bold text-gray-800">{value}</div></div>
            </div>
          ))}
          <div className="card p-4 flex items-center justify-between col-span-2">
            <span className="text-sm font-semibold text-gray-700">My Orders</span>
            <Link to="/orders" className="btn btn-brand btn-sm gap-1"><Package size={12} /> View All</Link>
          </div>
        </div>
      </div>

      {/* Addresses */}
      <div className="card p-5 mt-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-800 flex items-center gap-2"><MapPin size={16} /> Saved Addresses</h3>
          <button className="btn btn-ghost btn-sm" onClick={() => setAddrModal(true)}>+ Add Address</button>
        </div>
        {(customer.addresses || []).length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">No addresses saved yet</p>
        ) : (
          <div className="grid md:grid-cols-2 gap-3">
            {customer.addresses.map(a => (
              <div key={a._id} className={`border-2 rounded-xl p-4 text-sm ${a.isDefault ? 'border-brand' : 'border-gray-100'}`}>
                {a.isDefault && <span className="badge badge-brand mb-2">Default</span>}
                <div className="font-semibold">{a.name}</div>
                <div className="text-gray-500">{a.phone}</div>
                <div className="text-gray-500 mt-1">{a.street}, {a.city}</div>
                <div className="text-gray-500">{a.state} — {a.pincode}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end mt-4">
        <button onClick={logout} className="btn btn-ghost text-red-500 border-red-200 gap-2"><LogOut size={14}/> Sign Out</button>
      </div>

      {/* Edit Modal */}
      <Modal open={editModal} onClose={() => setEditModal(false)} title="Edit Profile"
        footer={<><button className="btn btn-ghost btn-sm" onClick={() => setEditModal(false)}>Cancel</button><button className="btn btn-brand btn-sm" onClick={saveProfile}>Save Changes</button></>}>
        <div className="space-y-3">
          <div><label className="label">Full Name</label><input className="input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} /></div>
          <div><label className="label">Phone</label><input className="input" type="tel" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} /></div>
        </div>
      </Modal>

      {/* Add Address Modal */}
      <Modal open={addrModal} onClose={() => setAddrModal(false)} title="Add New Address"
        footer={<><button className="btn btn-ghost btn-sm" onClick={() => setAddrModal(false)}>Cancel</button><button className="btn btn-brand btn-sm" onClick={saveAddress}>Save Address</button></>}>
        <div className="space-y-3">
          <div><label className="label">Label</label><select className="select" value={addrForm.label} onChange={e => setAddrForm(p => ({ ...p, label: e.target.value }))}><option>Home</option><option>Work</option><option>Other</option></select></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Name</label><input className="input" value={addrForm.name} onChange={e => setAddrForm(p => ({ ...p, name: e.target.value }))} /></div>
            <div><label className="label">Phone</label><input className="input" type="tel" value={addrForm.phone} onChange={e => setAddrForm(p => ({ ...p, phone: e.target.value }))} /></div>
          </div>
          <div><label className="label">Street Address</label><input className="input" value={addrForm.street} onChange={e => setAddrForm(p => ({ ...p, street: e.target.value }))} /></div>
          <div className="grid grid-cols-3 gap-2">
            <div><label className="label">City</label><input className="input" value={addrForm.city} onChange={e => setAddrForm(p => ({ ...p, city: e.target.value }))} /></div>
            <div><label className="label">State</label><input className="input" value={addrForm.state} onChange={e => setAddrForm(p => ({ ...p, state: e.target.value }))} /></div>
            <div><label className="label">Pincode</label><input className="input" value={addrForm.pincode} onChange={e => setAddrForm(p => ({ ...p, pincode: e.target.value }))} /></div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
