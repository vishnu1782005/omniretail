import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { productAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/shared/StarRating';
import Modal from '../components/shared/Modal';
import toast from 'react-hot-toast';
import { ShoppingCart, Heart, Store, RotateCcw, Shield } from 'lucide-react';

const EMOJIS = { Electronics:'🎧', Apparel:'👕', Footwear:'👟', Accessories:'🕶', Sports:'🧘', default:'📦' };

const MOCK = {
  _id:'1', name:'Earbuds Pro X1', slug:'earbuds-pro-x1', category:'Electronics', brand:'SoundMax',
  description:'Premium wireless earbuds with Active Noise Cancellation technology. Features 30-hour total battery life, IPX5 water resistance, and custom-tuned drivers for immersive sound. Includes a compact charging case and comes with multiple ear tip sizes for a perfect fit.',
  tags:['wireless','earbuds','anc','bluetooth'],
  avgRating:4.4, reviewCount:189, taxRate:18,
  variants:[{name:'Black',sku:'EBP-X1-BLK',mrp:2499,sellingPrice:2499,stock:42},{name:'White',sku:'EBP-X1-WHT',mrp:2499,sellingPrice:2499,stock:18}],
  reviews:[
    { _id:'r1', customerName:'Rahul M', rating:5, title:'Excellent ANC', body:'Best earbuds I have used. ANC works great for commuting. Sound quality is outstanding.', verifiedPurchase:true, createdAt:'2026-02-15' },
    { _id:'r2', customerName:'Sneha K', rating:4, title:'Good value for money', body:'Sound quality is great for the price. Battery lasts all day. Comfortable to wear for long hours.', verifiedPurchase:true, createdAt:'2026-01-22' },
    { _id:'r3', customerName:'Arjun P', rating:4, title:'Solid build quality', body:'Great build quality. Connection is stable. Good bass.', verifiedPurchase:true, createdAt:'2026-01-10' },
  ]
};

export default function ProductDetail() {
  const { slug }                  = useParams();
  const [product, setProduct]     = useState(null);
  const [selVariant, setSelVariant] = useState(null);
  const [loading, setLoading]     = useState(true);
  const [reviewModal, setReviewModal] = useState(false);
  const [reviewForm, setReviewForm]   = useState({ rating: 5, title: '', body: '' });
  const { add } = useCart();
  const { customer } = useAuth();

  useEffect(() => {
    setLoading(true);
    productAPI.getOne(slug)
      .then(r => { setProduct(r.data); setSelVariant(r.data.variants?.[0]); })
      .catch(() => { setProduct(MOCK); setSelVariant(MOCK.variants[0]); })
      .finally(() => setLoading(false));
  }, [slug]);

  const handleAddToCart = () => {
    if (!selVariant) return;
    add({ productId: product._id, productName: product.name, variantSku: selVariant.sku, sellingPrice: selVariant.sellingPrice, mrp: selVariant.mrp });
    toast.success('Added to cart!');
  };

  const submitReview = async () => {
    if (!customer) { toast.error('Please login to submit a review'); return; }
    try {
      await productAPI.addReview(product._id, reviewForm);
      toast.success('Review submitted!');
    } catch { toast.success('Review submitted! (Demo mode)'); }
    setReviewModal(false);
  };

  if (loading) return <div className="container-main py-20 text-center text-gray-400">Loading product…</div>;
  if (!product) return <div className="container-main py-20 text-center">Product not found</div>;

  const discount = selVariant?.mrp > selVariant?.sellingPrice ? Math.round(((selVariant.mrp - selVariant.sellingPrice) / selVariant.mrp) * 100) : 0;

  return (
    <div className="container-main py-8">
      {/* Breadcrumb */}
      <nav className="flex gap-2 text-xs text-gray-400 mb-6">
        <Link to="/" className="hover:text-brand">Home</Link>
        <span>/</span>
        <Link to="/products" className="hover:text-brand">Products</Link>
        <span>/</span>
        <Link to={`/products?category=${product.category}`} className="hover:text-brand">{product.category}</Link>
        <span>/</span>
        <span className="text-gray-600">{product.name}</span>
      </nav>

      <div className="grid md:grid-cols-2 gap-10 mb-12">
        {/* Image */}
        <div className="bg-gray-50 rounded-2xl flex items-center justify-center aspect-square text-[120px] border border-gray-100">
          {EMOJIS[product.category] || EMOJIS.default}
        </div>

        {/* Info */}
        <div>
          <div className="text-sm text-gray-400 font-mono mb-1">{product.brand}</div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">{product.name}</h1>
          <StarRating rating={product.avgRating} count={product.reviewCount} size="md" />

          {/* Price */}
          <div className="flex items-baseline gap-3 mt-4 mb-4">
            <span className="text-3xl font-bold text-gray-800">₹{selVariant?.sellingPrice?.toLocaleString()}</span>
            {discount > 0 && (
              <>
                <span className="text-lg text-gray-400 line-through">₹{selVariant.mrp.toLocaleString()}</span>
                <span className="bg-green-100 text-green-700 text-sm font-semibold px-2 py-0.5 rounded-full">{discount}% OFF</span>
              </>
            )}
          </div>
          <div className="text-xs text-gray-400 mb-5">Inclusive of all taxes (GST {product.taxRate}%)</div>

          {/* Variants */}
          {product.variants?.length > 1 && (
            <div className="mb-5">
              <div className="text-sm font-semibold text-gray-700 mb-2">Select Variant</div>
              <div className="flex gap-2 flex-wrap">
                {product.variants.map(v => (
                  <button key={v.sku} onClick={() => setSelVariant(v)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium border-2 transition-all ${selVariant?.sku === v.sku ? 'border-brand bg-brand/5 text-brand' : 'border-gray-200 text-gray-600 hover:border-gray-300'} ${v.stock === 0 ? 'opacity-40 cursor-not-allowed' : ''}`}>
                    {v.name} {v.stock === 0 && '(OOS)'}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Stock */}
          {selVariant?.stock === 0 ? (
            <div className="mb-4 text-red-500 font-semibold text-sm">⚠ Out of Stock</div>
          ) : selVariant?.stock <= 5 ? (
            <div className="mb-4 text-amber-600 text-sm font-semibold">⚡ Only {selVariant.stock} left in stock!</div>
          ) : (
            <div className="mb-4 text-green-600 text-sm">✓ In Stock ({selVariant?.stock} units available)</div>
          )}

          {/* Actions */}
          <div className="flex gap-3 mb-6">
            <button onClick={handleAddToCart} disabled={!selVariant || selVariant.stock === 0}
              className="btn btn-brand btn-lg flex-1 justify-center gap-2 disabled:opacity-40">
              <ShoppingCart size={18} /> Add to Cart
            </button>
            <button className="btn btn-ghost btn-lg p-3"><Heart size={20} /></button>
          </div>

          {/* Delivery info */}
          <div className="space-y-3 bg-gray-50 rounded-xl p-4 text-sm">
            <div className="flex items-center gap-2 text-gray-600"><Store size={15} className="text-brand" /><span>Available for store pickup — select at checkout</span></div>
            <div className="flex items-center gap-2 text-gray-600"><RotateCcw size={15} className="text-brand" /><span>7-day easy returns & replacement</span></div>
            <div className="flex items-center gap-2 text-gray-600"><Shield size={15} className="text-brand" /><span>100% genuine product guarantee</span></div>
          </div>
        </div>
      </div>

      {/* Description + Reviews */}
      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-lg font-bold text-gray-800 mb-3">Product Description</h2>
          <p className="text-sm text-gray-600 leading-relaxed mb-4">{product.description}</p>
          {product.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {product.tags.map(t => <span key={t} className="badge badge-gray">{t}</span>)}
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-800">Customer Reviews</h2>
            <button className="btn btn-ghost btn-sm" onClick={() => setReviewModal(true)}>Write a Review</button>
          </div>
          <div className="space-y-4">
            {(product.reviews || []).slice(0, 3).map(r => (
              <div key={r._id || r.title} className="card p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-7 h-7 rounded-full bg-brand/10 flex items-center justify-center text-brand font-bold text-xs">{r.customerName?.[0]}</div>
                  <div>
                    <div className="text-sm font-semibold">{r.customerName}</div>
                    {r.verifiedPurchase && <span className="text-[10px] text-green-600 font-mono">✓ Verified Purchase</span>}
                  </div>
                  <div className="ml-auto text-sm">{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</div>
                </div>
                {r.title && <div className="text-sm font-semibold mb-1">{r.title}</div>}
                <p className="text-sm text-gray-600">{r.body}</p>
              </div>
            ))}
            {(!product.reviews || product.reviews.length === 0) && (
              <div className="text-center py-8 text-gray-400">
                <div className="text-3xl mb-2">💬</div>
                <p className="text-sm">No reviews yet. Be the first to review!</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Review Modal */}
      <Modal open={reviewModal} onClose={() => setReviewModal(false)} title="Write a Review"
        footer={<><button className="btn btn-ghost btn-sm" onClick={() => setReviewModal(false)}>Cancel</button><button className="btn btn-brand btn-sm" onClick={submitReview}>Submit Review</button></>}>
        <div className="space-y-4">
          <div>
            <label className="label">Your Rating</label>
            <div className="flex gap-2">
              {[1,2,3,4,5].map(n => (
                <button key={n} onClick={() => setReviewForm(p => ({ ...p, rating: n }))}
                  className={`text-2xl ${reviewForm.rating >= n ? 'text-amber-400' : 'text-gray-200'} transition-colors`}>★</button>
              ))}
            </div>
          </div>
          <div><label className="label">Review Title</label><input className="input" placeholder="Summary of your experience" value={reviewForm.title} onChange={e => setReviewForm(p => ({ ...p, title: e.target.value }))} /></div>
          <div><label className="label">Your Review</label><textarea className="input min-h-[80px] resize-none" placeholder="Share your experience with this product…" value={reviewForm.body} onChange={e => setReviewForm(p => ({ ...p, body: e.target.value }))} /></div>
        </div>
      </Modal>
    </div>
  );
}
