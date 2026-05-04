import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, Heart, Search, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

export default function Navbar() {
  const { customer, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQ, setSearchQ] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQ.trim()) { navigate(`/products?q=${encodeURIComponent(searchQ)}`); setSearchQ(''); }
  };

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
      {/* Top strip */}
      <div className="bg-brand text-white text-xs text-center py-1.5 font-medium">
        Free shipping on orders above ₹999 | Use code SUMMER20 for 20% off
      </div>
      <div className="container-main">
        <div className="flex items-center justify-between h-14 gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 bg-brand rounded-lg flex items-center justify-center text-white font-bold text-sm">S</div>
            <div>
              <div className="font-bold text-gray-800 text-sm leading-tight">ShopRetail</div>
              <div className="text-[9px] text-gray-400 font-mono leading-tight">Domain 2 — E-Commerce</div>
            </div>
          </Link>

          {/* Nav links */}
          <nav className="hidden md:flex items-center gap-6">
            <Link to="/" className="nav-link">Home</Link>
            <Link to="/products" className="nav-link">All Products</Link>
            {['Electronics','Apparel','Footwear','Sports','Accessories'].map(c => (
              <Link key={c} to={`/products?category=${c}`} className="nav-link">{c}</Link>
            ))}
          </nav>

          {/* Search */}
          <form onSubmit={handleSearch} className="hidden md:flex items-center gap-2 flex-1 max-w-xs">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className="input pl-8 py-2 text-xs" placeholder="Search products…" value={searchQ} onChange={e => setSearchQ(e.target.value)} />
            </div>
          </form>

          {/* Actions */}
          <div className="flex items-center gap-2 shrink-0">
            {customer ? (
              <div className="flex items-center gap-2">
                <Link to="/profile" className="flex items-center gap-1.5 text-xs text-gray-600 hover:text-brand transition-colors">
                  <div className="w-7 h-7 rounded-full bg-brand/10 flex items-center justify-center text-brand font-bold text-xs">{customer.name[0]}</div>
                  <span className="hidden sm:block font-medium">{customer.name.split(' ')[0]}</span>
                </Link>
                <button onClick={() => { logout(); navigate('/'); }} className="text-xs text-gray-400 hover:text-danger transition-colors">Logout</button>
              </div>
            ) : (
              <Link to="/auth" className="btn btn-ghost btn-sm gap-1"><User size={13} /> Login</Link>
            )}
            <Link to="/wishlist" className="relative btn btn-ghost btn-sm p-2"><Heart size={16} /></Link>
            <Link to="/cart" className="relative btn btn-brand btn-sm gap-1.5">
              <ShoppingCart size={14} />
              <span>Cart</span>
              {itemCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">{itemCount}</span>
              )}
            </Link>
            <button className="md:hidden btn btn-ghost btn-sm p-2" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden py-3 border-t border-gray-100 space-y-2">
            <form onSubmit={handleSearch} className="flex gap-2 mb-3">
              <input className="input flex-1 text-sm" placeholder="Search…" value={searchQ} onChange={e => setSearchQ(e.target.value)} />
              <button type="submit" className="btn btn-brand btn-sm">Go</button>
            </form>
            {['Home', 'All Products', 'Electronics', 'Apparel', 'Footwear', 'Sports', 'Accessories'].map(l => (
              <Link key={l} to={l === 'Home' ? '/' : l === 'All Products' ? '/products' : `/products?category=${l}`}
                className="block py-2 text-sm text-gray-600 hover:text-brand" onClick={() => setMobileOpen(false)}>{l}</Link>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
