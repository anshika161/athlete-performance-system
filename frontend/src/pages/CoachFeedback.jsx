import { useEffect, useState } from 'react'
import { useAthlete } from '../context/AthleteContext'
import { addFeedback, getFeedback, deleteFeedback } from '../api/coach'
import Modal from '../components/ui/Modal'
import Loader from '../components/ui/Loader'
import { Plus, Trash2, MessageSquare, Star } from 'lucide-react'
import { format } from 'date-fns'

const EMPTY_FORM = {
  coachName: '', feedback: '', date: new Date().toISOString().split('T')[0], rating: ''
}

export default function CoachFeedback() {
  const { athlete } = useAthlete()
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const fetchFeedback = () => {
    setLoading(true)
    getFeedback(athlete.id).then(r => setEntries(r.data)).catch(setError).finally(() => setLoading(false))
  }

  useEffect(() => { fetchFeedback() }, [athlete.id])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await addFeedback(athlete.id, { ...form, rating: form.rating ? Number(form.rating) : null })
      setShowModal(false); setForm(EMPTY_FORM); fetchFeedback()
    } catch (err) { setError(err) } finally { setSubmitting(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this feedback?')) return
    await deleteFeedback(athlete.id, id); fetchFeedback()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Coach Feedback</h1>
          <p className="text-gray-500 text-sm mt-1">Log observations and feedback from your coach</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={() => setShowModal(true)}>
          <Plus size={16} /> Add Feedback
        </button>
      </div>

      {loading ? <Loader /> : entries.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <p className="text-4xl mb-3">💬</p>
          <p className="font-medium">No coach feedback yet</p>
          <p className="text-sm mt-1">Log what your coach said after training</p>
        </div>
      ) : (
        <div className="space-y-4">
          {entries.map(f => (
            <div key={f.id} className="card group hover:border-white/10 transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="flex gap-3 flex-1 min-w-0">
                  <MessageSquare size={15} className="text-accent shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      {f.coachName && (
                        <span className="text-xs font-semibold text-white bg-surface px-2 py-0.5 rounded-md border border-border">
                          {f.coachName}
                        </span>
                      )}
                      {f.rating && (
                        <span className="flex items-center gap-1 text-xs text-warn font-semibold">
                          <Star size={10} fill="currentColor" /> {f.rating}/10
                        </span>
                      )}
                      <span className="text-xs text-gray-500">
                        {format(new Date(f.date + 'T00:00:00'), 'EEE, dd MMM yyyy')}
                      </span>
                    </div>
                    <p className="text-sm text-gray-200 leading-relaxed">{f.feedback}</p>
                  </div>
                </div>
                <button onClick={() => handleDelete(f.id)}
                  className="text-gray-700 hover:text-danger transition-colors opacity-0 group-hover:opacity-100 shrink-0">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <Modal title="Add Coach Feedback" onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-gray-400 font-medium mb-1 block">Coach Name (optional)</label>
                <input className="input" placeholder="Coach name" value={form.coachName}
                  onChange={e => setForm({ ...form, coachName: e.target.value })} />
              </div>
              <div>
                <label className="text-xs text-gray-400 font-medium mb-1 block">Date</label>
                <input type="date" className="input" value={form.date}
                  onChange={e => setForm({ ...form, date: e.target.value })} required />
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-400 font-medium mb-1 block">Feedback</label>
              <textarea className="input resize-none" rows={4}
                placeholder='e.g. "Your run-up is more consistent. Work on the follow-through..."'
                value={form.feedback} onChange={e => setForm({ ...form, feedback: e.target.value })} required />
            </div>
            <div>
              <label className="text-xs text-gray-400 font-medium mb-1 block">Coach Rating (1–10, optional)</label>
              <input type="number" className="input" placeholder="e.g. 8" min="1" max="10"
                value={form.rating} onChange={e => setForm({ ...form, rating: e.target.value })} />
            </div>
            {error && <p className="text-danger text-sm">{error}</p>}
            <div className="flex gap-3 pt-1">
              <button type="submit" className="btn-primary flex-1" disabled={submitting}>
                {submitting ? 'Saving...' : 'Save Feedback'}
              </button>
              <button type="button" className="btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
