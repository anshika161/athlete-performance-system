import { useEffect, useState } from 'react'
import { useAthlete } from '../context/AthleteContext'
import { getSessions, logSession, markComplete, deleteSession } from '../api/sessions'
import Modal from '../components/ui/Modal'
import Loader from '../components/ui/Loader'
import { TypeBadge, StatusBadge } from '../components/ui/Badge'
import { Plus, CheckCircle, Trash2, Clock, StickyNote } from 'lucide-react'
import { format } from 'date-fns'

const PRACTICE_TYPES = ['BOWLING', 'GYM', 'RUNNING', 'STRETCHING', 'RECOVERY', 'OTHER']

const EMPTY_FORM = {
  practiceType: 'BOWLING',
  durationMinutes: '',
  notes: '',
  completed: false,
  date: new Date().toISOString().split('T')[0],
}

export default function Sessions() {
  const { athlete } = useAthlete()
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [filterType, setFilterType] = useState('ALL')
  const [error, setError] = useState('')

  const fetchSessions = () => {
    setLoading(true)
    getSessions(athlete.id)
      .then((res) => setSessions(res.data))
      .catch(setError)
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchSessions() }, [athlete.id])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await logSession(athlete.id, {
        ...form,
        durationMinutes: form.durationMinutes ? Number(form.durationMinutes) : null,
      })
      setShowModal(false)
      setForm(EMPTY_FORM)
      fetchSessions()
    } catch (err) {
      setError(err)
    } finally {
      setSubmitting(false)
    }
  }

  const handleComplete = async (sessionId) => {
    await markComplete(athlete.id, sessionId)
    fetchSessions()
  }

  const handleDelete = async (sessionId) => {
    if (!confirm('Delete this session?')) return
    await deleteSession(athlete.id, sessionId)
    fetchSessions()
  }

  const filtered = filterType === 'ALL'
    ? sessions
    : sessions.filter((s) => s.practiceType === filterType)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Practice Sessions</h1>
          <p className="text-gray-500 text-sm mt-1">{sessions.length} sessions logged</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={() => setShowModal(true)}>
          <Plus size={16} /> Log Session
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {['ALL', ...PRACTICE_TYPES].map((t) => (
          <button
            key={t}
            onClick={() => setFilterType(t)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              filterType === t
                ? 'bg-accent text-white'
                : 'bg-surface text-gray-400 hover:text-white border border-border'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Sessions list */}
      {loading ? (
        <Loader />
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <p className="text-4xl mb-3">🏋️</p>
          <p className="font-medium">No sessions yet</p>
          <p className="text-sm mt-1">Hit "Log Session" to get started</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((s) => (
            <div key={s.id} className="card flex items-center justify-between gap-4 hover:border-white/10 transition-colors">
              <div className="flex items-start gap-4 flex-1 min-w-0">
                <div className="flex flex-col gap-1.5 min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <TypeBadge type={s.practiceType} />
                    <StatusBadge completed={s.completed} />
                    <span className="text-xs text-gray-500">
                      {format(new Date(s.date + 'T00:00:00'), 'EEE, dd MMM yyyy')}
                    </span>
                  </div>
                  {s.notes && (
                    <p className="text-sm text-gray-300 truncate flex items-center gap-1.5">
                      <StickyNote size={12} className="text-gray-500 shrink-0" />
                      {s.notes}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                {s.durationMinutes && (
                  <span className="flex items-center gap-1 text-sm text-gray-400">
                    <Clock size={13} /> {s.durationMinutes} min
                  </span>
                )}
                {!s.completed && (
                  <button
                    onClick={() => handleComplete(s.id)}
                    className="flex items-center gap-1 text-xs text-success hover:text-green-400 transition-colors font-medium"
                  >
                    <CheckCircle size={14} /> Done
                  </button>
                )}
                <button
                  onClick={() => handleDelete(s.id)}
                  className="text-gray-600 hover:text-danger transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Log Session Modal */}
      {showModal && (
        <Modal title="Log Practice Session" onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs text-gray-400 font-medium mb-1 block">Practice Type</label>
              <select
                className="input"
                value={form.practiceType}
                onChange={(e) => setForm({ ...form, practiceType: e.target.value })}
              >
                {PRACTICE_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>

            <div>
              <label className="text-xs text-gray-400 font-medium mb-1 block">Date</label>
              <input
                type="date"
                className="input"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="text-xs text-gray-400 font-medium mb-1 block">Duration (minutes)</label>
              <input
                type="number"
                className="input"
                placeholder="e.g. 60"
                min="1"
                value={form.durationMinutes}
                onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
              />
            </div>

            <div>
              <label className="text-xs text-gray-400 font-medium mb-1 block">Notes</label>
              <textarea
                className="input resize-none"
                rows={3}
                placeholder="How did it go? Any observations..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setForm({ ...form, completed: !form.completed })}
                className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                  form.completed ? 'bg-success border-success' : 'border-border'
                }`}
              >
                {form.completed && <span className="text-white text-xs">✓</span>}
              </button>
              <label
                className="text-sm text-gray-300 cursor-pointer select-none"
                onClick={() => setForm({ ...form, completed: !form.completed })}
              >
                Mark as completed
              </label>
            </div>

            {error && <p className="text-danger text-sm">{error}</p>}

            <div className="flex gap-3 pt-1">
              <button type="submit" className="btn-primary flex-1" disabled={submitting}>
                {submitting ? 'Saving...' : 'Log Session'}
              </button>
              <button type="button" className="btn-ghost" onClick={() => setShowModal(false)}>
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
