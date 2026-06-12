import { useEffect, useState } from 'react'
import { useAthlete } from '../context/AthleteContext'
import { getMissed } from '../api/dashboard'
import Loader from '../components/ui/Loader'
import { TypeBadge } from '../components/ui/Badge'
import { AlertTriangle } from 'lucide-react'
import { format } from 'date-fns'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const TYPE_COLORS = {
  BOWLING: '#3b82f6', GYM: '#a855f7', RUNNING: '#22c55e',
  STRETCHING: '#eab308', RECOVERY: '#14b8a6', OTHER: '#6b7280',
}

export default function MissedSessions() {
  const { athlete } = useAthlete()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getMissed(athlete.id)
      .then((res) => setData(res.data))
      .catch(setError)
      .finally(() => setLoading(false))
  }, [athlete.id])

  if (loading) return <Loader />
  if (error) return <p className="text-danger">{error}</p>

  const missedByType = Object.entries(data.missedByType || {}).map(([type, count]) => ({ type, count }))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Missed Sessions</h1>
        <p className="text-gray-500 text-sm mt-1">Accountability — face your inconsistencies</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Missed',     value: data.totalMissed    },
          { label: 'Missed This Week', value: data.missedThisWeek },
          { label: 'Missed This Month',value: data.missedThisMonth},
        ].map(({ label, value }) => (
          <div key={label} className={`card text-center ${value > 0 ? 'border-danger/30' : ''}`}>
            <p className={`text-3xl font-black ${value > 0 ? 'text-danger' : 'text-white'}`}>{value}</p>
            <p className="text-xs text-gray-500 mt-1 font-medium uppercase tracking-wide">{label}</p>
          </div>
        ))}
      </div>

      {data.totalMissed === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <p className="text-4xl mb-3">🏆</p>
          <p className="font-medium text-white">Zero missed sessions!</p>
          <p className="text-sm mt-1">Insane discipline. Keep it up.</p>
        </div>
      ) : (
        <>
          {/* Missed by type chart */}
          {missedByType.length > 0 && (
            <div className="card">
              <p className="text-sm font-semibold text-white mb-4">Missed by Practice Type</p>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={missedByType} barSize={28}>
                  <XAxis dataKey="type" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis hide allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ background: '#1f1f1f', border: '1px solid #2a2a2a', borderRadius: 8 }}
                    labelStyle={{ color: '#fff', fontSize: 12 }}
                    cursor={{ fill: 'rgba(239,68,68,0.05)' }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {missedByType.map((entry, i) => (
                      <Cell key={i} fill={TYPE_COLORS[entry.type] || '#6b7280'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Missed sessions list */}
          <div className="card">
            <p className="text-sm font-semibold text-white mb-4">All Missed Sessions</p>
            <div className="space-y-2">
              {data.missedSessions.map((s) => (
                <div key={s.id} className="flex items-center justify-between py-2.5 px-3 rounded-lg bg-surface">
                  <div className="flex items-center gap-3">
                    <AlertTriangle size={13} className="text-danger shrink-0" />
                    <TypeBadge type={s.practiceType} />
                    <span className="text-sm text-gray-400 truncate max-w-xs">{s.notes || '—'}</span>
                  </div>
                  <span className="text-xs text-gray-500 shrink-0">
                    {format(new Date(s.date + 'T00:00:00'), 'dd MMM yyyy')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
