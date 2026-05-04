export default function StarRating({ rating = 0, count, size = 'sm' }) {
  const s = size === 'lg' ? 'text-lg' : size === 'md' ? 'text-base' : 'text-sm';
  return (
    <div className="flex items-center gap-1">
      <div className={`${s} leading-none`}>
        {[1,2,3,4,5].map(i => (
          <span key={i} className={i <= Math.round(rating) ? 'text-amber-400' : 'text-gray-200'}>★</span>
        ))}
      </div>
      {count !== undefined && <span className="text-xs text-gray-400 font-mono">{count > 0 ? `(${count})` : 'No reviews'}</span>}
    </div>
  );
}
