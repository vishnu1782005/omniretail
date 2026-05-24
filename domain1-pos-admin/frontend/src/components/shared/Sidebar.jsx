import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LayoutDashboard, ShoppingCart, Package, Truck, BookOpen, Tag, Users, ClipboardList, BarChart2, LogOut, Layers, Megaphone } from 'lucide-react';

const navItems = [
  { section: null, items: [{ label: 'Dashboard', icon: LayoutDashboard, to: '/' }] },
  {
    section: 'POS', items: [
      { label: 'Billing Terminal', icon: ShoppingCart, to: '/pos' },
      { label: 'Shift Manager',    icon: ClipboardList, to: '/shift' },
    ]
  },
  {
    section: 'Admin', items: [
      { label: 'Product Catalog', icon: BookOpen,   to: '/catalog' },
      { label: 'Inventory',       icon: Package,    to: '/inventory' },
      { label: 'Procurement',     icon: Truck,      to: '/procurement' },
      { label: 'Promotions',      icon: Tag,        to: '/promotions' },
      { label: 'Staff & Roles',   icon: Users,      to: '/staff' },
      { label: 'Reports',         icon: BarChart2,  to: '/reports' },
      { label: 'Order Management',icon: ClipboardList, to: '/orders' },
      { label: 'E-Com Analytics', icon: Layers,     to: '/analytics' },
      { label: 'Meta Ads',        icon: Megaphone,  to: '/meta-ads' },
    ]
  },
];

export default function Sidebar() {
  const { staff, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <aside className="w-52 min-w-[208px] bg-primary flex flex-col overflow-hidden">
      {/* Logo */}
      <div className="px-4 py-5 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-danger rounded-md flex items-center justify-center text-white font-bold text-xs">R</div>
          <div>
            <div className="text-white text-sm font-bold">RetailOS</div>
            <div className="text-white/40 text-[10px] font-mono">POS & Admin</div>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2 bg-white/5 rounded px-2 py-1.5">
          <div className="w-2 h-2 rounded-full bg-danger"></div>
          <span className="text-[10px] text-white/40 font-mono uppercase tracking-wider">Domain 1 — Store Ops</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-2">
        {navItems.map((group, gi) => (
          <div key={gi} className="py-1">
            {group.section && <div className="px-4 py-1 text-[10px] font-semibold text-white/30 uppercase tracking-widest">{group.section}</div>}
            {group.items.map(item => (
              <NavLink
                key={item.to} to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
              >
                <item.icon size={15} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* User */}
      <div className="p-3 border-t border-white/10">
        <div className="flex items-center gap-2 mb-2.5">
          <div className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center text-white font-bold text-xs">{staff?.name?.[0]}</div>
          <div className="min-w-0">
            <div className="text-white text-xs font-semibold truncate">{staff?.name}</div>
            <div className="text-white/40 text-[10px] font-mono">{staff?.role}</div>
          </div>
        </div>
        <button onClick={() => { logout(); navigate('/login'); }} className="flex items-center gap-1.5 w-full px-2 py-1.5 text-xs text-white/40 hover:text-white/80 transition-colors">
          <LogOut size={12} /> Sign out
        </button>
      </div>
    </aside>
  );
}
