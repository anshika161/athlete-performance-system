import { useEffect, useState } from 'react'
import { useAthlete } from '../context/AthleteContext'
import { getDisciplineScore } from '../api/discipline'
import Loader from '../components/ui/Loader'
import { RadialBarChart, RadialBar, ResponsiveContainer } from 'recharts'

const GRADE_COLORS = { S: '#f97316', A: '#22c55e', B: '#3b82f6', C: '#eab308', D: '#ef4444' }
const GRADE_BG     = { S: 'border-orange-500/40 bg-orange-500/5', A: 'border-green-500/40 bg-green-500/5', B: 'border-blue-500/40 bg-blue-500/5', C: 'border-yellow-500/40 bg-yellow-500/5', D: 'border-red-500/40 bg-red-500/5' }

function ScoreFactor({ label, value, color }) {
  return (
    <div className="card">
      <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-2">{label}</p>
      <div className="flex items-end justify-between mb-2">
        <span className="text-2xl font-black" style={{ color }}>{value}%</span>
      </div>
      <div className="w-full bg-surface rounded-full h-1.5">
        <div className="h-1.5 rounded-full transition-all" style={{ width: `${Math.min(value, 100)}%`, background: color }} />
      </div>
    </div>
  )
}

export default function DisciplineScore() {
  const { athlete } = useAthlete()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getDisciplineScore(athlete.id)
      .then(r => setData(r.data))
      .catch(setError)
      .finally(() => setLoading(false))
  }, [athlete.id])

  if (loading) return <Loader />
  if (error) return <p className="text-danger">{error}</p>

  const color = GRADE_COLORS[data.grade]
  const chartData = [{ value: data.overallScore, fill: color }]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Discipline Score</h1>
        <p className="text-gray-500 text-sm mt-1">Based on your last 30 days</p>
      </div>

      {/* Hero score card */}
      <div className={`card border-2 ${GRADE_BG[data.grade]} flex flex-col items-center py-10`}>
        <div className="relative w-48 h-48">
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart cx="50%" cy="50%" innerRadius="70%" outerRadius="100%"
              data={chartData} startAngle={90} endAngle={90 - (data.overallScore / 100) * 360}>
              <RadialBar dataKey="value" cornerRadius={8} background={{ fill: '#2a2a2a' }} />
            </RadialBarChart>
          </ResponsiveContainer>
          {/* Centre text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-black" style={{ color }}>{data.overallScore}</span>
            <span className="text-xs text-gray-500 font-semibold tracking-wider">/ 100</span>
          </div>
        </div>

        <div className="text-center mt-4">
          <span className="text-5xl font-black" style={{ color }}>Grade {data.grade}</span>
          <p className="text-gray-400 text-sm mt-2 italic max-w-xs">"{data.message}"</p>
        </div>

        <div className="flex gap-8 mt-6 text-center">
          <div>
            <p className="text-2xl font-black text-white">{data.currentStreak}</p>
            <p className="text-xs text-gray-500">Current Streak</p>
          </div>
          <div>
            <p className="text-2xl font-black text-white">{data.completedLast30}</p>
            <p className="text-xs text-gray-500">Sessions Done</p>
          </div>
          <div>
            <p className="text-2xl font-black text-white">{data.activeDaysLast30}</p>
            <p className="text-xs text-gray-500">Active Days</p>
          </div>
        </div>
      </div>

      {/* Score breakdown */}
      <div>
        <p className="text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wider">Score Breakdown</p>
        <div className="grid grid-cols-2 gap-4">
          <ScoreFactor label="Completion Rate (40%)" value={data.completionRate} color="#f97316" />
          <ScoreFactor label="Consistency (30%)"     value={data.consistencyRate} color="#22c55e" />
          <ScoreFactor label="Streak Score (20%)"    value={data.streakScore}     color="#3b82f6" />
          <ScoreFactor label="Recovery Logging (10%)" value={data.recoveryScore}  color="#a855f7" />
        </div>
      </div>

      {/* How it's calculated */}
      <div className="card bg-surface/50">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">How It's Calculated</p>
        <div className="space-y-1.5 text-xs text-gray-500">
          <p>🔥 <span className="text-gray-400">Completion Rate (40%)</span> — completed sessions ÷ total sessions logged</p>
          <p>📅 <span className="text-gray-400">Consistency (30%)</span> — active days in last 30 ÷ 30</p>
          <p>⚡ <span className="text-gray-400">Streak Score (20%)</span> — current streak ÷ 30 days</p>
          <p>😴 <span className="text-gray-400">Recovery Logging (10%)</span> — recovery logs ÷ 30 days</p>
        </div>
      </div>
    </div>
  )
}
