import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { productAPI } from '../services/api';
import ProductCard from '../components/shop/ProductCard';
import { ArrowRight, Truck, RefreshCw, Shield, Star } from 'lucide-react';
import io from 'socket.io-client';

const socket = io('http://localhost:5002');

const MOCK = [
  { _id:'1', name:'Earbuds Pro X1',  slug:'earbuds-pro-x1',  category:'Electronics', brand:'SoundMax',    avgRating:4.4, reviewCount:189, isFeatured:true,  variants:[{sku:'EBP-X1-BLK',mrp:2499,sellingPrice:2499,stock:42}] },
  { _id:'2', name:'Cotton T-Shirt',  slug:'cotton-t-shirt',  category:'Apparel',     brand:'ComfortWear', avgRating:4.2, reviewCount:84,  isFeatured:true,  variants:[{sku:'TSH-CTN-M-W',mrp:999,sellingPrice:999,stock:60}] },
  { _id:'3', name:'Running Shoes',   slug:'running-shoes',   category:'Footwear',    brand:'SpeedStep',   avgRating:4.6, reviewCount:312, isFeatured:true,  variants:[{sku:'RSH-42-GRN',mrp:3499,sellingPrice:2999,stock:15}] },
  { _id:'4', name:'Wireless Charger',slug:'wireless-charger',category:'Electronics', brand:'ChargeFast',  avgRating:4.1, reviewCount:96,  isFeatured:false, variants:[{sku:'WCH-15W-WHT',mrp:1299,sellingPrice:1099,stock:30}] },
  { _id:'5', name:'Yoga Mat',        slug:'yoga-mat',        category:'Sports',      brand:'ZenFlex',     avgRating:4.7, reviewCount:214, isFeatured:true,  variants:[{sku:'YGM-6MM-BLU',mrp:1499,sellingPrice:1299,stock:25}] },
  { _id:'6', name:'Sunglasses UV400',slug:'sunglasses-uv400',category:'Accessories', brand:'ShadePro',    avgRating:4.4, reviewCount:72,  isFeatured:true,  variants:[{sku:'SGL-UV4-BLK',mrp:2199,sellingPrice:1799,stock:15}] },
  { _id:'7', name:'Phone Case',      slug:'phone-case',      category:'Accessories', brand:'ClearShield', avgRating:3.8, reviewCount:54,  isFeatured:false, variants:[{sku:'PCS-CLR-15',mrp:299,sellingPrice:249,stock:80}] },
  { _id:'8', name:'Water Bottle 1L', slug:'water-bottle-1l', category:'Sports',      brand:'HydraFlow',   avgRating:4.5, reviewCount:128, isFeatured:false, variants:[{sku:'WBT-1L-BLU',mrp:599,sellingPrice:499,stock:50}] },
];

const CATS = [
  { name:'Electronics', emoji:'🎧', bg:'bg-blue-50', color:'text-blue-600' },
  { name:'Apparel',     emoji:'👕', bg:'bg-green-50', color:'text-green-600' },
  { name:'Footwear',    emoji:'👟', bg:'bg-orange-50', color:'text-orange-600' },
  { name:'Sports',      emoji:'🏃', bg:'bg-red-50',  color:'text-red-600' },
  { name:'Accessories', emoji:'🕶', bg:'bg-purple-50',color:'text-purple-600' },
];

export default function Home() {
  const [featured, setFeatured] = useState(MOCK);
  const [loading, setLoading]   = useState(false);

  useEffect(() => {
    setLoading(true);
    productAPI.getFeatured()
      .then(r => setFeatured(r.data?.length ? r.data : MOCK))
      .catch(() => setFeatured(MOCK))
      .finally(() => setLoading(false));

    socket.on('stock-updated', (data) => {
      setFeatured(prev => prev.map(p => p._id === data.productId ? { ...p, stock: data.stock } : p));
    });

    return () => socket.off('stock-updated');
  }, []);

  return (
    <div>
      {/* Hero Banner */}
      <section className="bg-gradient-to-br from-brand via-brand-dark to-gray-900 text-white">
        <div className="container-main py-16 flex flex-col md:flex-row items-center gap-10">
          <div className="flex-1">
            <span className="inline-block bg-white/10 text-xs px-3 py-1 rounded-full mb-4 font-mono">New Collection 2026</span>
            <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-4">Shop Smart,<br/><span className="text-amber-300">Live Better</span></h1>
            <p className="text-white/70 mb-8 text-base max-w-md">Discover thousands of products. Free shipping on orders above ₹999. Easy 7-day returns.</p>
            <div className="flex gap-3">
              <Link to="/products" className="btn bg-white text-brand font-bold hover:bg-amber-50 btn-lg gap-2">
                Shop Now <ArrowRight size={16} />
              </Link>
              <Link to="/products?featured=true" className="btn bg-white/10 text-white hover:bg-white/20 btn-lg">
                View Deals
              </Link>
            </div>
          </div>
          <div className="hidden md:flex items-center justify-center flex-1">
            <div className="grid grid-cols-2 gap-3">
              {['🎧','👟','👕','🧘'].map((e, i) => (
                <div key={i} className="w-24 h-24 bg-white/10 rounded-2xl flex items-center justify-center text-4xl backdrop-blur-sm">{e}</div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="bg-white border-b border-gray-100">
        <div className="container-main py-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: Truck,     label:'Free Shipping', sub:'Orders above ₹999' },
              { icon: RefreshCw, label:'Easy Returns',  sub:'7-day return policy' },
              { icon: Shield,    label:'Secure Payment',sub:'100% safe checkout' },
              { icon: Star,      label:'Best Quality',  sub:'Verified products' },
            ].map(({ icon: Icon, label, sub }) => (
              <div key={label} className="flex items-center gap-3 py-2">
                <div className="w-9 h-9 bg-brand/10 rounded-lg flex items-center justify-center shrink-0">
                  <Icon size={18} className="text-brand" />
                </div>
                <div><div className="text-sm font-semibold text-gray-800">{label}</div><div className="text-xs text-gray-400">{sub}</div></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container-main py-10">
        <h2 className="section-title">Shop by Category</h2>
        <p className="section-sub">Explore our wide range of products</p>
        <div className="grid grid-cols-5 gap-4">
          {CATS.map(cat => (
            <Link key={cat.name} to={`/products?category=${cat.name}`}
              className={`${cat.bg} rounded-xl p-5 text-center hover:scale-105 transition-transform cursor-pointer`}>
              <div className="text-3xl mb-2">{cat.emoji}</div>
              <div className={`text-sm font-semibold ${cat.color}`}>{cat.name}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="container-main py-6 pb-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="section-title mb-0">Featured Products</h2>
            <p className="text-sm text-gray-400 mt-1">Hand-picked top sellers</p>
          </div>
          <Link to="/products" className="btn btn-ghost btn-sm gap-1">View All <ArrowRight size={12} /></Link>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => <div key={i} className="h-72 bg-gray-100 rounded-xl animate-pulse"></div>)}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {featured.slice(0, 8).map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        )}
      </section>

      {/* Banner */}
      <section className="container-main pb-12">
        <div className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-2xl p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-2xl font-bold mb-2">Use code SUMMER20</h3>
            <p className="text-white/80">Get 20% off on all orders above ₹500. Valid till 30th April 2026.</p>
          </div>
          <Link to="/products" className="btn bg-white text-amber-600 font-bold hover:bg-amber-50 shrink-0">Shop Now</Link>
        </div>
      </section>
    </div>
  );
}
