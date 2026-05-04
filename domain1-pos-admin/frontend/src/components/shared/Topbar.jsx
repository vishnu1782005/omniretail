import { Bell, Settings, Wifi } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const titles = {
  '/': 'Dashboard', '/pos': 'POS Billing Terminal', '/shift': 'Shift Manager',
  '/catalog': 'Product Catalog', '/inventory': 'Inventory', '/procurement': 'Procurement & Vendors',
  '/promotions': 'Promotions & Offers', '/staff': 'Staff & Roles', '/reports': 'Reports & Analytics',
};

export default function Topbar() {
  const { pathname } = useLocation();
  return (
    <header className="h-13 min-h-[52px] bg-white border-b border-gray-100 flex items-center px-5 gap-3 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
      <h1 className="text-sm font-bold text-gray-800">{titles[pathname] || 'RetailOS'}</h1>
      <div className="ml-auto flex items-center gap-2">
        <div className="flex items-center gap-1.5 text-xs text-gray-400 font-mono mr-2">
          <Wifi size={12} className="text-green-500" />
          <span>Live</span>
        </div>
        <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-gray-400 hover:bg-gray-50 transition-colors"><Bell size={14} /></button>
        <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-gray-400 hover:bg-gray-50 transition-colors"><Settings size={14} /></button>
      </div>
    </header>
  );
}
