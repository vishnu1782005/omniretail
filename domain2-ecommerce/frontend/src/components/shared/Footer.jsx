import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 mt-16">
      <div className="container-main py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 bg-brand rounded-lg flex items-center justify-center text-white font-bold text-sm">S</div>
              <span className="text-white font-bold">ShopRetail</span>
            </div>
            <p className="text-sm">Your trusted omni-channel retail partner. Shop online or visit our stores.</p>
          </div>
          {[
            { title:'Quick Links', links:['Home','All Products','Deals','New Arrivals'] },
            { title:'Customer Care', links:['My Orders','Returns','Track Order','Contact Us'] },
            { title:'Categories', links:['Electronics','Apparel','Footwear','Sports','Accessories'] },
          ].map(col => (
            <div key={col.title}>
              <h4 className="text-white font-semibold text-sm mb-3">{col.title}</h4>
              <ul className="space-y-2">
                {col.links.map(l => <li key={l}><Link to="#" className="text-sm hover:text-white transition-colors">{l}</Link></li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-gray-800 pt-6 flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-xs">© 2026 ShopRetail. Domain 2 — E-Commerce Platform.</p>
          <div className="flex items-center gap-4 text-xs">
            <span>🔒 Secure Checkout</span><span>🚚 Free Shipping ₹999+</span><span>↩ Easy Returns</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
