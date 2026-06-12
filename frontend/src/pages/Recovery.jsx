import { useEffect, useState } from 'react'
import { useAthlete } from '../context/AthleteContext'
import { saveRecovery, getRecovery, deleteRecovery } from '../api/recovery'
import Modal from '../components/ui/Modal'
import Loader from '../components/ui/Loader'
import { Plus, Trash2, Moon, Bed } from 'lucide-react'
import { format } from 'date-fns'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

const EMPTY_FORM = {
  date: new Date().toISOString().split('T')[0],
  sorenessLevel: 3, sleepHours: 7, restDay: false, notes: ''
}

function SorenessBar({ level }) {
  const color = level <= 3 ? '#22c55e' : level <= 6 ? '#eab308' : '#ef4444'
  return (
    <div className="w-full bg-surface rounded-full h-1.5">
      <div className="h-1.5 rounded-full transition-all" style={{ width: `${level * 10}%`, background: color }} />
    </div>
  )
}

export default function Recovery() {
  const { athlete } = useAthlete()
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const fetchLogs = () => {
    setLoading(true)
    getRecovery(athlete.id).then(r => setLogs(r.data)).catch(setError).finally(() => setLoading(false))
  }

  useEffect(() => { fetchLogs() }, [athlete.id])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await saveRecovery(athlete.id, { ...form, sorenessLevel: Number(form.sorenessLevel), sleepHours: Number(form.sleepHours) })
      setShowModal(false); setForm(EMPTY_FORM); fetchLogs()
    } catch (err) { setError(err) } finally { setSubmitting(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this log?')) return
    await deleteRecovery(athlete.id, id); fetchLogs()
  }

  // Chart data — last 14 days oldest first
  const chartData = [...logs].reverse().slice(-14).map(l => ({
    date: format(new Date(l.date + 'T00:00:00'), 'dd MMM'),
    sleep: l.sleepHours,
    soreness: l.sorenessLevel,
  }))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Recovery Tracking</h1>
          <p className="text-gray-500 text-sm mt-1">Monitor soreness, sleep and rest days</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={() => setShowModal(true)}>
          <Plus size={16} /> Log Today
        </button>
      </div>

      {loading ? <Loader /> : (
        <>
          {/* Sleep + Soreness trend chart */}
          {chartData.length > 1 && (
            <div className="card">
              <p className="text-sm font-semibold text-white mb-4">Sleep & Soreness Trends</p>
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="sleepGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="soreGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
                  <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: '#1f1f1f', border: '1px solid #2a2a2a', borderRadius: 8 }}
                    labelStyle={{ color: '#fff', fontSize: 12 }} />
                  <Area type="monotone" dataKey="sleep" name="Sleep (hrs)" stroke="#3b82f6"
                    strokeWidth={2} fill="url(#sleepGrad)" />
                  <Area type="monotone" dataKey="soreness" name="Soreness (1-10)" stroke="#ef4444"
                    strokeWidth={2} fill="url(#soreGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}

          {logs.length === 0 ? (
            <div className="text-center py-20 text-gray-500">
              <p className="text-4xl mb-3">😴</p>
              <p className="font-medium">No recovery logs yet</p>
              <p className="text-sm mt-1">Track sleep and soreness daily for better insights</p>
            </div>
          ) : (
            <div className="space-y-3">
              {logs.map(l => (
                <div key={l.id} className="card group hover:border-white/10 transition-colors">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-3 flex-wrap">
                        <span className="text-sm font-semibold text-white">
                          {format(new Date(l.date + 'T00:00:00'), 'EEE, dd MMM yyyy')}
                        </span>
                        {l.restDay && (
                          <span className="text-xs bg-teal-500/15 text-teal-400 px-2 py-0.5 rounded-md font-semibold flex items-center gap-1">
                            <Bed size={10} /> Rest Day
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        {l.sleepHours != null && (
                          <div className="flex items-center gap-2">
                            <Moon size={13} className="text-blue-400 shrink-0" />
                            <span className="text-sm text-white font-semibold">{l.sleepHours}h</span>
                            <span className="text-xs text-gray-500">sleep</span>
                          </div>
                        )}
                        {l.sorenessLevel != null && (
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs text-gray-500">Soreness</span>
                              <span className={`text-sm font-bold ${
                                l.sorenessLevel <= 3 ? 'text-success' : l.sorenessLevel <= 6 ? 'text-warn' : 'text-danger'
                              }`}>{l.sorenessLevel}/10</span>
                            </div>
                            <SorenessBar level={l.sorenessLevel} />
                          </div>
                        )}
                      </div>
                      {l.notes && <p className="text-xs text-gray-500 mt-2 italic">"{l.notes}"</p>}
                    </div>
                    <button onClick={() => handleDelete(l.id)}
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
        <Modal title="Log Recovery" onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs text-gray-400 font-medium mb-1 block">Date</label>
              <input type="date" className="input" value={form.date}
                onChange={e => setForm({ ...form, date: e.target.value })} required />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-xs text-gray-400 font-medium">Soreness Level</label>
                <span className={`text-sm font-bold ${
                  form.sorenessLevel <= 3 ? 'text-success' : form.sorenessLevel <= 6 ? 'text-warn' : 'text-danger'
                }`}>{form.sorenessLevel}/10</span>
              </div>
              <input type="range" min={1} max={10} className="w-full" value={form.sorenessLevel}
                onChange={e => setForm({ ...form, sorenessLevel: Number(e.target.value) })} />
              <div className="flex justify-between text-xs text-gray-600 mt-0.5">
                <span>Fresh</span><span>Very sore</span>
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-400 font-medium mb-1 block">Sleep (hours)</label>
              <input type="number" className="input" placeholder="e.g. 7.5" min="0" max="24" step="0.5"
                value={form.sleepHours} onChange={e => setForm({ ...form, sleepHours: e.target.value })} />
            </div>
            <div className="flex items-center gap-3">
              <button type="button"
                onClick={() => setForm({ ...form, restDay: !form.restDay })}
                className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                  form.restDay ? 'bg-teal-500 border-teal-500' : 'border-border'
                }`}>
                {form.restDay && <span className="text-white text-xs">✓</span>}
              </button>
              <label className="text-sm text-gray-300 cursor-pointer select-none"
                onClick={() => setForm({ ...form, restDay: !form.restDay })}>
                Rest Day
              </label>
            </div>
            <div>
              <label className="text-xs text-gray-400 font-medium mb-1 block">Notes (optional)</label>
              <textarea className="input resize-none" rows={2} placeholder="Any physical sensations, aches..."
                value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
            </div>
            {error && <p className="text-danger text-sm">{error}</p>}
            <div className="flex gap-3 pt-1">
              <button type="submit" className="btn-primary flex-1" disabled={submitting}>
                {submitting ? 'Saving...' : 'Save Log'}
              </button>
              <button type="button" className="btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
