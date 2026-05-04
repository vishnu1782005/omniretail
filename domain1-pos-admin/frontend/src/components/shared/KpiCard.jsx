export default function KpiCard({ label, value, note, noteType = 'neutral', accent = 'blue' }) {
  const accents = { blue: 'text-primary', red: 'text-danger', green: 'text-success', amber: 'text-warning' };
  const noteColors = { up: 'text-success', down: 'text-danger', neutral: 'text-gray-400' };
  return (
    <div className="kpi-card">
      <div className="kpi-label">{label}</div>
      <div className={`kpi-value ${accents[accent] || ''}`}>{value}</div>
      {note && <div className={`kpi-note ${noteColors[noteType]}`}>{note}</div>}
    </div>
  );
}
