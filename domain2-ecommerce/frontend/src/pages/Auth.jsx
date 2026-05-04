import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Auth() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name:'', email:'priya@example.com', phone:'', password:'Customer@123' });
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const f = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') { await login(form.email, form.password); toast.success('Welcome back!'); }
      else { await register(form); toast.success('Account created!'); }
      navigate('/');
    } catch (err) { toast.error(err.message || 'Authentication failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex w-12 h-12 bg-brand rounded-xl items-center justify-center mb-4">
            <span className="text-white font-bold text-lg">S</span>
          </div>
          <h1 className="text-xl font-bold text-gray-800">ShopRetail</h1>
          <p className="text-sm text-gray-400 mt-1">Domain 2 — E-Commerce</p>
        </div>

        <div className="card p-6">
          <div className="flex gap-1 bg-gray-100 rounded-lg p-1 mb-6">
            {[['login','Sign In'],['register','Create Account']].map(([k,l]) => (
              <button key={k} onClick={() => setMode(k)}
                className={`flex-1 py-1.5 rounded-md text-sm font-semibold transition-all ${mode === k ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>{l}</button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div><label className="label">Full Name</label><input className="input" value={form.name} onChange={f('name')} placeholder="Your full name" required /></div>
                <div><label className="label">Phone Number</label><input className="input" type="tel" value={form.phone} onChange={f('phone')} placeholder="+91 XXXXX XXXXX" required /></div>
              </>
            )}
            <div><label className="label">Email Address</label><input className="input" type="email" value={form.email} onChange={f('email')} required /></div>
            <div><label className="label">Password</label><input className="input" type="password" value={form.password} onChange={f('password')} required /></div>
            <button type="submit" disabled={loading} className="btn btn-brand w-full justify-center py-2.5">
              {loading ? 'Please wait…' : mode === 'login' ? 'Sign In →' : 'Create Account →'}
            </button>
          </form>

          <div className="mt-4 p-3 bg-gray-50 rounded-lg text-xs text-gray-400 font-mono">
            <div>priya@example.com / Customer@123</div>
            <div>rajan@example.com / Customer@123</div>
          </div>
        </div>
        <p className="text-center text-xs text-gray-400 mt-4">Domain 2 — Customer E-Commerce Platform</p>
      </div>
    </div>
  );
}
