import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productAPI } from '../services/api';
import ProductCard from '../components/shop/ProductCard';
import { SlidersHorizontal, X } from 'lucide-react';

const MOCK_ALL = [
  { _id:'1', name:'Earbuds Pro X1',  slug:'earbuds-pro-x1',  category:'Electronics', brand:'SoundMax',    avgRating:4.4, reviewCount:189, variants:[{sku:'EBP-X1-BLK',mrp:2499,sellingPrice:2499,stock:42}] },
  { _id:'2', name:'Cotton T-Shirt',  slug:'cotton-t-shirt',  category:'Apparel',     brand:'ComfortWear', avgRating:4.2, reviewCount:84,  variants:[{sku:'TSH-CTN-M-W',mrp:999,sellingPrice:999,stock:60}] },
  { _id:'3', name:'Running Shoes',   slug:'running-shoes',   category:'Footwear',    brand:'SpeedStep',   avgRating:4.6, reviewCount:312, variants:[{sku:'RSH-42-GRN',mrp:3499,sellingPrice:2999,stock:15}] },
  { _id:'4', name:'Wireless Charger',slug:'wireless-charger',category:'Electronics', brand:'ChargeFast',  avgRating:4.1, reviewCount:96,  variants:[{sku:'WCH-15W-WHT',mrp:1299,sellingPrice:1099,stock:30}] },
  { _id:'5', name:'Yoga Mat',        slug:'yoga-mat',        category:'Sports',      brand:'ZenFlex',     avgRating:4.7, reviewCount:214, variants:[{sku:'YGM-6MM-BLU',mrp:1499,sellingPrice:1299,stock:25}] },
  { _id:'6', name:'Phone Case',      slug:'phone-case',      category:'Accessories', brand:'ClearShield', avgRating:3.8, reviewCount:54,  variants:[{sku:'PCS-CLR-15',mrp:299,sellingPrice:249,stock:80}] },
  { _id:'7', name:'Water Bottle 1L', slug:'water-bottle-1l', category:'Sports',      brand:'HydraFlow',   avgRating:4.5, reviewCount:128, variants:[{sku:'WBT-1L-BLU',mrp:599,sellingPrice:499,stock:50}] },
  { _id:'8', name:'Sunglasses UV400',slug:'sunglasses-uv400',category:'Accessories', brand:'ShadePro',    avgRating:4.4, reviewCount:72,  variants:[{sku:'SGL-UV4-BLK',mrp:2199,sellingPrice:1799,stock:15}] },
  { _id:'9', name:'Chino Pants',     slug:'chino-pants',     category:'Apparel',     brand:'ClassicFit',  avgRating:4.1, reviewCount:45,  variants:[{sku:'CHP-KHK-30',mrp:1599,sellingPrice:1399,stock:22}] },
  { _id:'10',name:'Desk Lamp LED',   slug:'desk-lamp-led',   category:'Electronics', brand:'BrightDesk',  avgRating:4.5, reviewCount:88,  variants:[{sku:'DLP-LED-WHT',mrp:1899,sellingPrice:1599,stock:6}] },
  { _id:'11',name:'Tote Bag Canvas', slug:'tote-bag-canvas', category:'Accessories', brand:'UrbanCarry',  avgRating:4.3, reviewCount:67,  variants:[{sku:'TBG-CNV-NTL',mrp:799,sellingPrice:699,stock:34}] },
  { _id:'12',name:'USB-C Cable 2m',  slug:'usb-c-cable-2m',  category:'Electronics', brand:'LinkFast',    avgRating:4.0, reviewCount:43,  variants:[{sku:'USBC-2M-BLK',mrp:499,sellingPrice:399,stock:5}] },
];

const CATS  = ['Electronics','Apparel','Footwear','Sports','Accessories'];
const SORTS = [
  { label:'Featured',      val:'-createdAt' },
  { label:'Price: Low',    val:'price_asc' },
  { label:'Price: High',   val:'price_desc' },
  { label:'Top Rated',     val:'rating' },
];

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState(MOCK_ALL);
  const [loading, setLoading]   = useState(false);
  const [total, setTotal]       = useState(MOCK_ALL.length);
  const [mobileFilter, setMobileFilter] = useState(false);

  const catFilter  = searchParams.get('category') || '';
  const qFilter    = searchParams.get('q') || '';
  const sortFilter = searchParams.get('sort') || '-createdAt';
  const minP       = searchParams.get('minPrice') || '';
  const maxP       = searchParams.get('maxPrice') || '';

  const load = useCallback(() => {
    setLoading(true);
    const params = {};
    if (catFilter) params.category = catFilter;
    if (qFilter)   params.q = qFilter;
    if (sortFilter)params.sort = sortFilter;
    if (minP) params.minPrice = minP;
    if (maxP) params.maxPrice = maxP;
    productAPI.getAll(params)
      .then(r => { setProducts(r.data?.length ? r.data : filterMock()); setTotal(r.total || filterMock().length); })
      .catch(() => { const filtered = filterMock(); setProducts(filtered); setTotal(filtered.length); })
      .finally(() => setLoading(false));
  }, [catFilter, qFilter, sortFilter, minP, maxP]);

  const filterMock = () => {
    let list = [...MOCK_ALL];
    if (catFilter) list = list.filter(p => p.category === catFilter);
    if (qFilter)   list = list.filter(p => p.name.toLowerCase().includes(qFilter.toLowerCase()));
    if (minP) list = list.filter(p => p.variants[0]?.sellingPrice >= +minP);
    if (maxP) list = list.filter(p => p.variants[0]?.sellingPrice <= +maxP);
    return list;
  };

  useEffect(() => { load(); }, [load]);

  const setParam = (key, val) => setSearchParams(prev => { const n = new URLSearchParams(prev); if (val) n.set(key, val); else n.delete(key); return n; });

  const FilterPanel = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Categories</h3>
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="radio" name="cat" checked={!catFilter} onChange={() => setParam('category','')} className="accent-brand" />
            <span>All Categories</span>
          </label>
          {CATS.map(c => (
            <label key={c} className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="radio" name="cat" checked={catFilter === c} onChange={() => setParam('category', c)} className="accent-brand" />
              <span>{c}</span>
            </label>
          ))}
        </div>
      </div>
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Price Range</h3>
        <div className="grid grid-cols-2 gap-2">
          <input className="input text-xs py-1.5" placeholder="Min ₹" type="number" value={minP} onChange={e => setParam('minPrice', e.target.value)} />
          <input className="input text-xs py-1.5" placeholder="Max ₹" type="number" value={maxP} onChange={e => setParam('maxPrice', e.target.value)} />
        </div>
      </div>
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Rating</h3>
        {[4,3,2].map(r => (
          <label key={r} className="flex items-center gap-2 text-sm cursor-pointer mb-2">
            <input type="checkbox" className="accent-brand" />
            <span>{'★'.repeat(r)}{'☆'.repeat(5-r)} & above</span>
          </label>
        ))}
      </div>
    </div>
  );

  return (
    <div className="container-main py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-800">
            {catFilter || qFilter ? (catFilter || `Search: "${qFilter}"`) : 'All Products'}
          </h1>
          <p className="text-sm text-gray-400 mt-0.5">{total} products found</p>
        </div>
        <div className="flex items-center gap-2">
          {(catFilter || qFilter || minP || maxP) && (
            <button onClick={() => setSearchParams({})} className="btn btn-ghost btn-sm gap-1 text-red-500 border-red-200">
              <X size={12} /> Clear Filters
            </button>
          )}
          <select className="select w-40 text-sm" value={sortFilter} onChange={e => setParam('sort', e.target.value)}>
            {SORTS.map(s => <option key={s.val} value={s.val}>{s.label}</option>)}
          </select>
          <button className="btn btn-ghost btn-sm md:hidden gap-1" onClick={() => setMobileFilter(true)}>
            <SlidersHorizontal size={13} /> Filters
          </button>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Sidebar Filters */}
        <aside className="hidden md:block w-52 shrink-0">
          <div className="card p-4 sticky top-20"><FilterPanel /></div>
        </aside>

        {/* Products Grid */}
        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => <div key={i} className="h-72 bg-gray-100 rounded-xl animate-pulse"></div>)}
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400">
              <span className="text-5xl mb-4">🔍</span>
              <p className="text-base font-semibold">No products found</p>
              <p className="text-sm mt-1">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {products.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilter && (
        <div className="fixed inset-0 z-50 bg-black/50 md:hidden" onClick={() => setMobileFilter(false)}>
          <div className="absolute right-0 top-0 bottom-0 w-72 bg-white p-5 overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-5">
              <h2 className="font-bold">Filters</h2>
              <button onClick={() => setMobileFilter(false)}><X size={18} /></button>
            </div>
            <FilterPanel />
          </div>
        </div>
      )}
    </div>
  );
}
