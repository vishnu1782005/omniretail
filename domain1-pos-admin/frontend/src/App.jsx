import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Sidebar from './components/shared/Sidebar';
import Topbar  from './components/shared/Topbar';
import Login        from './pages/Login';
import Dashboard    from './pages/Dashboard';
import POS          from './pages/POS';
import Inventory    from './pages/Inventory';
import Procurement  from './pages/Procurement';
import Catalog      from './pages/Catalog';
import Promotions   from './pages/Promotions';
import Staff        from './pages/Staff';
import Shift        from './pages/Shift';
import Reports      from './pages/Reports';
import Analytics   from './pages/Analytics';
import Orders      from './pages/Orders';
import MetaAds     from './pages/MetaAds';

function PrivateRoute({ children }) {
  const { staff, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen text-sm text-gray-400">Loading…</div>;
  return staff ? children : <Navigate to="/login" replace />;
}

function AppShell() {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-hidden bg-gray-50">
          <Routes>
            <Route path="/"             element={<Dashboard />} />
            <Route path="/pos"          element={<POS />} />
            <Route path="/inventory"    element={<Inventory />} />
            <Route path="/procurement"  element={<Procurement />} />
            <Route path="/catalog"      element={<Catalog />} />
            <Route path="/promotions"   element={<Promotions />} />
            <Route path="/staff"        element={<Staff />} />
            <Route path="/shift"        element={<Shift />} />
            <Route path="/reports"      element={<Reports />} />
            <Route path="/analytics"   element={<Analytics />} />
            <Route path="/orders"      element={<Orders />} />
            <Route path="/meta-ads"    element={<MetaAds />} />
            <Route path="*"             element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/*" element={<PrivateRoute><AppShell /></PrivateRoute>} />
        </Routes>
      </CartProvider>
    </AuthProvider>
  );
}
