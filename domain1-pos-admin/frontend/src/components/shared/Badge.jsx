const variants = {
  green: 'badge badge-green', red: 'badge badge-red',
  amber: 'badge badge-amber', blue: 'badge badge-blue',
  active: 'badge badge-green', inactive: 'badge badge-red',
  pending: 'badge badge-amber', approved: 'badge badge-blue',
  open: 'badge badge-green', closed: 'badge badge-red',
  low: 'badge badge-amber', out: 'badge badge-red', ok: 'badge badge-green',
};
export default function Badge({ type = 'blue', label }) {
  return <span className={variants[type] || 'badge badge-blue'}>{label || type}</span>;
}
