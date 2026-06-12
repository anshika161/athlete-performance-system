import { useEffect, useState } from 'react'
import { useAthlete } from '../context/AthleteContext'
import { getReflections, addReflection, deleteReflection } from '../api/reflections'
import Modal from '../components/ui/Modal'
import Loader from '../components/ui/Loader'
import { Plus, Trash2, Quote } from 'lucide-react'
import { format } from 'date-fns'

export default function Reflections() {
  const { athlete } = useAthlete()
  const [reflections, setReflections] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ content: '', date: new Date().toISOString().split('T')[0] })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const fetchReflections = () => {
    setLoading(true)
    getReflections(athlete.id)
      .then((res) => setReflections(res.data))
      .catch(setError)
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchReflections() }, [athlete.id])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await addReflection(athlete.id, form)
      setShowModal(false)
      setForm({ content: '', date: new Date().toISOString().split('T')[0] })
      fetchReflections()
    } catch (err) {
      setError(err)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this reflection?')) return
    await deleteReflection(athlete.id, id)
    fetchReflections()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Reflections</h1>
          <p className="text-gray-500 text-sm mt-1">Your thoughts, observations, and self-analysis</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={() => setShowModal(true)}>
          <Plus size={16} /> Add Reflection
        </button>
      </div>

      {loading ? <Loader /> : reflections.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <p className="text-4xl mb-3">📝</p>
          <p className="font-medium">No reflections yet</p>
          <p className="text-sm mt-1">"Run-up felt smooth", "Yorkers inconsistent" — write it down</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reflections.map((r) => (
            <div key={r.id} className="card group hover:border-white/10 transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="flex gap-3 flex-1 min-w-0">
                  <Quote size={16} className="text-accent shrink-0 mt-0.5" />
                  <p className="text-gray-200 text-sm leading-relaxed">{r.content}</p>
                </div>
                <button
                  onClick={() => handleDelete(r.id)}
                  className="text-gray-700 hover:text-danger transition-colors opacity-0 group-hover:opacity-100 shrink-0"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <p className="text-xs text-gray-600 mt-3 pl-7">
                {format(new Date(r.date + 'T00:00:00'), 'EEEE, dd MMMM yyyy')}
              </p>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <Modal title="Add Reflection" onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="space-y-4">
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
              <label className="text-xs text-gray-400 font-medium mb-1 block">Your Reflection</label>
              <textarea
                className="input resize-none"
                rows={5}
                placeholder='e.g. "Run-up felt smooth today. Need to work on yorker accuracy under pressure..."'
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                required
              />
            </div>
            {error && <p className="text-danger text-sm">{error}</p>}
            <div className="flex gap-3 pt-1">
              <button type="submit" className="btn-primary flex-1" disabled={submitting}>
                {submitting ? 'Saving...' : 'Save Reflection'}
              </button>
              <button type="button" className="btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
