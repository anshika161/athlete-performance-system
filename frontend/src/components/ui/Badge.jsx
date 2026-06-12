const TYPE_COLORS = {
  BOWLING:    'bg-blue-500/15 text-blue-400',
  GYM:        'bg-purple-500/15 text-purple-400',
  RUNNING:    'bg-green-500/15 text-green-400',
  STRETCHING: 'bg-yellow-500/15 text-yellow-400',
  RECOVERY:   'bg-teal-500/15 text-teal-400',
  OTHER:      'bg-gray-500/15 text-gray-400',
}

export function TypeBadge({ type }) {
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-md ${TYPE_COLORS[type] || TYPE_COLORS.OTHER}`}>
      {type}
    </span>
  )
}

export function StatusBadge({ completed }) {
  return completed ? (
    <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-success/15 text-success">DONE</span>
  ) : (
    <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-warn/15 text-warn">PENDING</span>
  )
}
