import { useEffect, useState } from 'react'
import { useAthlete } from '../context/AthleteContext'
import { getDashboard } from '../api/dashboard'
import StatCard from '../components/ui/StatCard'
import Loader from '../components/ui/Loader'
import { TypeBadge, StatusBadge } from '../components/ui/Badge'
import { Clock, TrendingUp, Target, AlertCircle } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from 'recharts'
import { format } from 'date-fns'

const TYPE_CHART_COLORS = {
  BOWLING: '#3b82f6', GYM: '#a855f7', RUNNING: '#22c55e',
  STRETCHING: '#eab308', RECOVERY: '#14b8a6', OTHER: '#6b7280',
}

export default function Dashboard() {
  const { athlete } = useAthlete()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getDashboard(athlete.id)
      .then((res) => setData(res.data))
      .catch(setError)
  }, [athlete.id])

  if (error) return <p className="text-danger">{error}</p>
  if (!data) return <Loader text="Loading dashboard..." />

  // Last 7 days bar chart data
  const last7 = Object.entries(data.last7DaysActivity).map(([date, count]) => ({
    day: format(new Date(date + 'T00:00:00'), 'EEE'),
    sessions: count,
  }))

  // Practice type breakdown
  const typeBreakdown = Object.entries(data.practiceTypeBreakdown).map(([type, mins]) => ({
    type,
    hours: +(mins / 60).toFixed(1),
  }))

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">
          Hey {athlete.name.split(' ')[0]} 👋
        </h1>
        <p className="text-gray-500 text-sm mt-1">Here's your performance overview</p>
      </div>

      {/* Streak hero + stats row */}
      <div className="grid grid-cols-4 gap-4">
        {/* Streak — hero card */}
        <div className="card col-span-1 border-accent/40 bg-accent/5 flex flex-col items-center justify-center py-6 gap-1">
          <span className="text-5xl">🔥</span>
          <p className="text-5xl font-black text-accent mt-2">{data.currentStreak}</p>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Day Streak</p>
          <p className="text-xs text-gray-500 mt-1">Best: {data.longestStreak} days</p>
        </div>

        {/* Other stats */}
        <StatCard
          label="Total Practice"
          value={`${data.totalPracticeHours}h`}
          sub="all time"
          icon={Clock}
        />
        <StatCard
          label="Weekly Consistency"
          value={`${data.weeklyConsistencyPercent}%`}
          sub={`${data.completedSessionsThisWeek} / ${data.totalSessionsThisWeek} sessions`}
          icon={TrendingUp}
        />
        <StatCard
          label="Missed (Total)"
          value={data.missedSessionsTotal}
          sub={`${data.missedSessionsThisWeek} this week`}
          icon={AlertCircle}
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-2 gap-6">
        {/* Last 7 days activity */}
        <div className="card">
          <p className="text-sm font-semibold text-white mb-4">Last 7 Days</p>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={last7} barSize={24}>
              <XAxis dataKey="day" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis hide allowDecimals={false} />
              <Tooltip
                contentStyle={{ background: '#1f1f1f', border: '1px solid #2a2a2a', borderRadius: 8 }}
                labelStyle={{ color: '#fff', fontSize: 12 }}
                itemStyle={{ color: '#f97316' }}
                cursor={{ fill: 'rgba(249,115,22,0.05)' }}
              />
              <Bar dataKey="sessions" radius={[4, 4, 0, 0]}>
                {last7.map((entry, i) => (
                  <Cell key={i} fill={entry.sessions > 0 ? '#f97316' : '#2a2a2a'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Practice type breakdown */}
        <div className="card">
          <p className="text-sm font-semibold text-white mb-4">Practice Breakdown (hours)</p>
          {typeBreakdown.length === 0 ? (
            <p className="text-gray-500 text-sm py-10 text-center">No completed sessions yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={typeBreakdown} barSize={24} layout="vertical">
                <XAxis type="number" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis dataKey="type" type="category" tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} width={80} />
                <Tooltip
                  contentStyle={{ background: '#1f1f1f', border: '1px solid #2a2a2a', borderRadius: 8 }}
                  labelStyle={{ color: '#fff', fontSize: 12 }}
                  cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                />
                <Bar dataKey="hours" radius={[0, 4, 4, 0]}>
                  {typeBreakdown.map((entry, i) => (
                    <Cell key={i} fill={TYPE_CHART_COLORS[entry.type] || '#6b7280'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Recent sessions */}
      <div className="card">
        <p className="text-sm font-semibold text-white mb-4">Recent Sessions</p>
        {data.recentSessions.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-6">No sessions logged yet. Go log one!</p>
        ) : (
          <div className="space-y-2">
            {data.recentSessions.map((s) => (
              <div key={s.id} className="flex items-center justify-between py-2.5 px-3 rounded-lg bg-surface hover:bg-white/5 transition-colors">
                <div className="flex items-center gap-3">
                  <TypeBadge type={s.practiceType} />
                  <span className="text-sm text-gray-300">{s.notes || '—'}</span>
                </div>
                <div className="flex items-center gap-4 text-right">
                  <span className="text-xs text-gray-500">{s.durationMinutes ? `${s.durationMinutes} min` : '—'}</span>
                  <span className="text-xs text-gray-500">{format(new Date(s.date + 'T00:00:00'), 'dd MMM')}</span>
                  <StatusBadge completed={s.completed} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
