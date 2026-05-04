import { Link } from 'react-router-dom';
import { ShoppingCart, Heart } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { customerAPI } from '../../services/api';
import StarRating from '../shared/StarRating';
import toast from 'react-hot-toast';

const EMOJIS = { Electronics:'🎧', Apparel:'👕', Footwear:'👟', Accessories:'🕶', Sports:'🧘', default:'📦' };

export default function ProductCard({ product }) {
  const { add } = useCart();
  const { customer } = useAuth();
  const v = product.variants?.[0];
  const discount = v?.mrp && v.mrp > v.sellingPrice ? Math.round(((v.mrp - v.sellingPrice) / v.mrp) * 100) : 0;

  const handleAddToCart = (e) => {
    e.preventDefault();
    if (!v) return;
    add({ productId: product._id, productName: product.name, variantSku: v.sku, sellingPrice: v.sellingPrice, mrp: v.mrp });
    toast.success(`${product.name} added to cart`);
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    if (!customer) { toast.error('Please login to add to wishlist'); return; }
    try { await customerAPI.toggleWishlist(product._id); toast.success('Wishlist updated'); }
    catch { toast.error('Failed to update wishlist'); }
  };

  return (
    <Link to={`/products/${product.slug || product._id}`} className="product-card group block">
      {/* Image */}
      <div className="relative h-48 bg-gray-50 flex items-center justify-center border-b border-gray-100">
        <span className="text-5xl">{EMOJIS[product.category] || EMOJIS.default}</span>
        {discount > 0 && (
          <span className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">{discount}% OFF</span>
        )}
        {product.isFeatured && !discount && (
          <span className="absolute top-2 left-2 bg-brand text-white text-[10px] font-bold px-2 py-0.5 rounded-full">FEATURED</span>
        )}
        <button onClick={handleWishlist} className="absolute top-2 right-2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50">
          <Heart size={14} className="text-gray-400 hover:text-red-500 transition-colors" />
        </button>
      </div>

      {/* Info */}
      <div className="p-3">
        <div className="text-[10px] text-gray-400 font-mono mb-1">{product.brand}</div>
        <h3 className="text-sm font-semibold text-gray-800 mb-1 line-clamp-2 leading-snug">{product.name}</h3>
        <StarRating rating={product.avgRating} count={product.reviewCount} />
        <div className="flex items-center gap-2 mt-2">
          <span className="text-base font-bold text-gray-800">₹{v?.sellingPrice?.toLocaleString()}</span>
          {v?.mrp > v?.sellingPrice && <span className="text-xs text-gray-400 line-through">₹{v.mrp.toLocaleString()}</span>}
        </div>
        {v?.stock === 0 ? (
          <div className="mt-2 text-xs text-red-500 font-semibold">Out of Stock</div>
        ) : v?.stock <= 5 ? (
          <div className="mt-2 text-xs text-amber-600">Only {v.stock} left!</div>
        ) : null}
      </div>

      <div className="px-3 pb-3">
        <button onClick={handleAddToCart} disabled={!v || v.stock === 0}
          className="w-full btn btn-brand btn-sm justify-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed">
          <ShoppingCart size={13} /> Add to Cart
        </button>
      </div>
    </Link>
  );
}
