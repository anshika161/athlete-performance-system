export default function StatCard({ label, value, sub, icon: Icon, accent = false }) {
  return (
    <div className={`card flex flex-col gap-3 ${accent ? 'border-accent/40 bg-accent/5' : ''}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{label}</span>
        {Icon && <Icon size={16} className={accent ? 'text-accent' : 'text-gray-600'} />}
      </div>
      <div>
        <p className={`text-3xl font-bold ${accent ? 'text-accent' : 'text-white'}`}>{value}</p>
        {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
      </div>
    </div>
  )
}
