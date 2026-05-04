import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar   from './components/shared/Navbar';
import Footer   from './components/shared/Footer';
import Home         from './pages/Home';
import Products     from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart         from './pages/Cart';
import Checkout     from './pages/Checkout';
import Orders       from './pages/Orders';
import Profile      from './pages/Profile';
import Auth         from './pages/Auth';

function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Routes>
          <Route path="/auth" element={<Auth />} />
          <Route path="/*" element={
            <Layout>
              <Routes>
                <Route path="/"               element={<Home />} />
                <Route path="/products"       element={<Products />} />
                <Route path="/products/:slug" element={<ProductDetail />} />
                <Route path="/cart"           element={<Cart />} />
                <Route path="/checkout"       element={<Checkout />} />
                <Route path="/orders"         element={<Orders />} />
                <Route path="/profile"        element={<Profile />} />
                <Route path="/wishlist"       element={<Navigate to="/products" />} />
                <Route path="*"               element={<Navigate to="/" />} />
              </Routes>
            </Layout>
          } />
        </Routes>
      </CartProvider>
    </AuthProvider>
  );
}
