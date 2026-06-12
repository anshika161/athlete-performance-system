import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAthlete } from '../context/AthleteContext'
import { createAthlete, getAthlete } from '../api/athletes'

const SPORTS = [
  'Cricket - Bowler', 'Cricket - Batsman', 'Cricket - All-rounder',
  'Football', 'Basketball', 'Athletics', 'Swimming', 'Gym / Fitness', 'Other',
]

export default function Setup() {
  const { setAthlete } = useAthlete()
  const navigate = useNavigate()
  const [tab, setTab] = useState('create') // 'create' | 'existing'
  const [form, setForm] = useState({ name: '', email: '', sport: SPORTS[0] })
  const [existingId, setExistingId] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleCreate = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      const res = await createAthlete(form)
      setAthlete({ id: res.data.id, name: res.data.name, sport: res.data.sport })
      navigate('/')
    } catch (err) {
      setError(typeof err === 'string' ? err : 'Failed to create athlete')
    } finally {
      setSubmitting(false)
    }
  }

  const handleExisting = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      const res = await getAthlete(existingId)
      setAthlete({ id: res.data.id, name: res.data.name, sport: res.data.sport })
      navigate('/')
    } catch {
      setError('Athlete not found. Check the ID.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">🔥</div>
          <h1 className="text-3xl font-black text-white">Athlete OS</h1>
          <p className="text-gray-500 mt-2 text-sm">Discipline. Consistency. Performance.</p>
        </div>

        {/* Card */}
        <div className="card">
          {/* Tabs */}
          <div className="flex gap-1 p-1 bg-surface rounded-lg mb-6">
            {[
              { key: 'create',   label: 'Create Profile' },
              { key: 'existing', label: 'I have an ID'   },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => { setTab(key); setError('') }}
                className={`flex-1 py-2 rounded-md text-sm font-semibold transition-colors ${
                  tab === key ? 'bg-card text-white shadow' : 'text-gray-500 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === 'create' ? (
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-xs text-gray-400 font-medium mb-1 block">Your Name</label>
                <input
                  className="input"
                  placeholder="e.g. Rohit Sharma"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 font-medium mb-1 block">Email</label>
                <input
                  type="email"
                  className="input"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 font-medium mb-1 block">Sport</label>
                <select
                  className="input"
                  value={form.sport}
                  onChange={(e) => setForm({ ...form, sport: e.target.value })}
                >
                  {SPORTS.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              {error && <p className="text-danger text-sm">{error}</p>}
              <button type="submit" className="btn-primary w-full mt-2" disabled={submitting}>
                {submitting ? 'Setting up...' : 'Start Tracking 🔥'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleExisting} className="space-y-4">
              <div>
                <label className="text-xs text-gray-400 font-medium mb-1 block">Athlete ID</label>
                <input
                  type="number"
                  className="input"
                  placeholder="Enter your athlete ID"
                  value={existingId}
                  onChange={(e) => setExistingId(e.target.value)}
                  required
                  min="1"
                />
              </div>
              <p className="text-xs text-gray-600">Your ID was shown when you first created your profile.</p>
              {error && <p className="text-danger text-sm">{error}</p>}
              <button type="submit" className="btn-primary w-full mt-2" disabled={submitting}>
                {submitting ? 'Loading...' : 'Continue →'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
