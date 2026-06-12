import { useEffect, useState } from 'react'
import { useAthlete } from '../context/AthleteContext'
import { saveRating, getRatings, deleteRating } from '../api/ratings'
import Modal from '../components/ui/Modal'
import Loader from '../components/ui/Loader'
import { Plus, Trash2, Star } from 'lucide-react'
import { format } from 'date-fns'
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid
} from 'recharts'

const METRICS = [
  { key: 'bowlingRhythm', label: 'Bowling Rhythm', color: '#3b82f6' },
  { key: 'fitness',       label: 'Fitness',        color: '#22c55e' },
  { key: 'energy',        label: 'Energy',          color: '#f97316' },
  { key: 'focus',         label: 'Focus',           color: '#a855f7' },
  { key: 'mood',          label: 'Mood',            color: '#eab308' },
]

const EMPTY_FORM = {
  date: new Date().toISOString().split('T')[0],
  bowlingRhythm: 7, fitness: 7, energy: 7, focus: 7, mood: 7, notes: ''
}

function RatingSlider({ label, value, onChange, color }) {
  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <label className="text-xs text-gray-400 font-medium">{label}</label>
        <span className="text-sm font-bold" style={{ color }}>{value}/10</span>
      </div>
      <input
        type="range" min={1} max={10} value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full accent-accent h-1.5 rounded-full cursor-pointer"
        style={{ accentColor: color }}
      />
    </div>
  )
}

export default function PerformanceRating() {
  const { athlete } = useAthlete()
  const [ratings, setRatings] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const fetchRatings = () => {
    setLoading(true)
    getRatings(athlete.id).then(r => setRatings(r.data)).catch(setError).finally(() => setLoading(false))
  }

  useEffect(() => { fetchRatings() }, [athlete.id])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await saveRating(athlete.id, form)
      setShowModal(false); setForm(EMPTY_FORM); fetchRatings()
    } catch (err) { setError(err) } finally { setSubmitting(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this rating?')) return
    await deleteRating(athlete.id, id); fetchRatings()
  }

  // Prepare chart data (last 14, oldest first)
  const chartData = [...ratings].reverse().slice(-14).map(r => ({
    date: format(new Date(r.date + 'T00:00:00'), 'dd MMM'),
    bowlingRhythm: r.bowlingRhythm,
    fitness:       r.fitness,
    energy:        r.energy,
    focus:         r.focus,
    mood:          r.mood,
  }))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Performance Rating</h1>
          <p className="text-gray-500 text-sm mt-1">Daily self-assessment — track your peaks and dips</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={() => setShowModal(true)}>
          <Plus size={16} /> Rate Today
        </button>
      </div>

      {loading ? <Loader /> : (
        <>
          {/* Trend chart */}
          {chartData.length > 1 && (
            <div className="card">
              <p className="text-sm font-semibold text-white mb-4">Performance Trends (last 14 days)</p>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
                  <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 10]} tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: '#1f1f1f', border: '1px solid #2a2a2a', borderRadius: 8 }}
                    labelStyle={{ color: '#fff', fontSize: 12 }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11, color: '#9ca3af' }} />
                  {METRICS.map(m => (
                    <Line key={m.key} type="monotone" dataKey={m.key} name={m.label}
                      stroke={m.color} strokeWidth={2} dot={false} />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Ratings list */}
          {ratings.length === 0 ? (
            <div className="text-center py-20 text-gray-500">
              <p className="text-4xl mb-3">⭐</p>
              <p className="font-medium">No ratings yet</p>
              <p className="text-sm mt-1">Rate yourself daily to track your performance over time</p>
            </div>
          ) : (
            <div className="space-y-3">
              {ratings.map(r => (
                <div key={r.id} className="card hover:border-white/10 transition-colors group">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <span className="text-sm font-semibold text-white">
                          {format(new Date(r.date + 'T00:00:00'), 'EEE, dd MMM yyyy')}
                        </span>
                        <span className="flex items-center gap-1 text-xs bg-accent/15 text-accent px-2 py-0.5 rounded-md font-bold">
                          <Star size={10} fill="currentColor" /> {r.averageRating} avg
                        </span>
                      </div>
                      <div className="grid grid-cols-5 gap-3">
                        {METRICS.map(m => (
                          r[m.key] != null && (
                            <div key={m.key} className="text-center">
                              <div className="text-lg font-black" style={{ color: m.color }}>{r[m.key]}</div>
                              <div className="text-xs text-gray-600 mt-0.5">{m.label.split(' ')[0]}</div>
                            </div>
                          )
                        ))}
                      </div>
                      {r.notes && <p className="text-xs text-gray-500 mt-2 italic">"{r.notes}"</p>}
                    </div>
                    <button onClick={() => handleDelete(r.id)}
                      className="text-gray-700 hover:text-danger transition-colors opacity-0 group-hover:opacity-100 shrink-0">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {showModal && (
        <Modal title="Rate Your Day" onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs text-gray-400 font-medium mb-1 block">Date</label>
              <input type="date" className="input" value={form.date}
                onChange={e => setForm({ ...form, date: e.target.value })} required />
            </div>
            {METRICS.map(m => (
              <RatingSlider key={m.key} label={m.label} value={form[m.key]} color={m.color}
                onChange={v => setForm({ ...form, [m.key]: v })} />
            ))}
            <div>
              <label className="text-xs text-gray-400 font-medium mb-1 block">Notes (optional)</label>
              <textarea className="input resize-none" rows={2} placeholder="How did the day feel overall?"
                value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
            </div>
            {error && <p className="text-danger text-sm">{error}</p>}
            <div className="flex gap-3 pt-1">
              <button type="submit" className="btn-primary flex-1" disabled={submitting}>
                {submitting ? 'Saving...' : 'Save Rating ⭐'}
              </button>
              <button type="button" className="btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
