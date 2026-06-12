import { useEffect, useState } from 'react'
import { useAthlete } from '../context/AthleteContext'
import { createGoal, getGoals, logProgress, toggleGoal, deleteGoal } from '../api/goals'
import Modal from '../components/ui/Modal'
import Loader from '../components/ui/Loader'
import { Plus, Trash2, Target, TrendingUp, CheckCircle2, PauseCircle } from 'lucide-react'
import { format } from 'date-fns'

const UNITS = ['REPS', 'KM', 'MINUTES', 'HOURS', 'SESSIONS', 'BALLS', 'WICKETS', 'KG']

const EMPTY_GOAL = {
  title: '', description: '', targetValue: '', unit: 'SESSIONS',
  startDate: new Date().toISOString().split('T')[0], endDate: '',
}
const EMPTY_PROGRESS = { valueLogged: '', date: new Date().toISOString().split('T')[0], notes: '' }

function ProgressBar({ percent }) {
  const clamped = Math.min(percent, 100)
  return (
    <div className="w-full bg-surface rounded-full h-2 mt-2">
      <div
        className={`h-2 rounded-full transition-all ${clamped >= 100 ? 'bg-success' : 'bg-accent'}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  )
}

export default function Goals() {
  const { athlete } = useAthlete()
  const [goals, setGoals] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [progressModal, setProgressModal] = useState(null) // goalId
  const [goalForm, setGoalForm] = useState(EMPTY_GOAL)
  const [progressForm, setProgressForm] = useState(EMPTY_PROGRESS)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const fetchGoals = () => {
    setLoading(true)
    getGoals(athlete.id).then(r => setGoals(r.data)).catch(setError).finally(() => setLoading(false))
  }

  useEffect(() => { fetchGoals() }, [athlete.id])

  const handleCreate = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await createGoal(athlete.id, { ...goalForm, targetValue: Number(goalForm.targetValue), endDate: goalForm.endDate || null })
      setShowCreate(false); setGoalForm(EMPTY_GOAL); fetchGoals()
    } catch (err) { setError(err) } finally { setSubmitting(false) }
  }

  const handleProgress = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await logProgress(athlete.id, progressModal, { ...progressForm, valueLogged: Number(progressForm.valueLogged) })
      setProgressModal(null); setProgressForm(EMPTY_PROGRESS); fetchGoals()
    } catch (err) { setError(err) } finally { setSubmitting(false) }
  }

  const handleToggle = async (goalId) => { await toggleGoal(athlete.id, goalId); fetchGoals() }
  const handleDelete = async (goalId) => {
    if (!confirm('Delete this goal?')) return
    await deleteGoal(athlete.id, goalId); fetchGoals()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Goals</h1>
          <p className="text-gray-500 text-sm mt-1">Set targets, log progress, hit them</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={() => setShowCreate(true)}>
          <Plus size={16} /> New Goal
        </button>
      </div>

      {loading ? <Loader /> : goals.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <p className="text-4xl mb-3">🎯</p>
          <p className="font-medium">No goals set yet</p>
          <p className="text-sm mt-1">Set your first goal and start tracking</p>
        </div>
      ) : (
        <div className="space-y-4">
          {goals.map((g) => (
            <div key={g.id} className={`card hover:border-white/10 transition-colors ${!g.active ? 'opacity-60' : ''}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Target size={14} className="text-accent" />
                    <span className="font-semibold text-white">{g.title}</span>
                    {g.completionPercent >= 100 && (
                      <span className="text-xs bg-success/15 text-success px-2 py-0.5 rounded-md font-semibold">ACHIEVED 🏆</span>
                    )}
                    {!g.active && (
                      <span className="text-xs bg-gray-500/15 text-gray-400 px-2 py-0.5 rounded-md font-semibold">PAUSED</span>
                    )}
                  </div>
                  {g.description && <p className="text-xs text-gray-500 mt-1">{g.description}</p>}

                  <div className="mt-3">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-gray-400">
                        <span className="text-white font-bold">{g.progressValue}</span>
                        <span className="text-gray-500"> / {g.targetValue} {g.unit}</span>
                      </span>
                      <span className={`font-bold ${g.completionPercent >= 100 ? 'text-success' : 'text-accent'}`}>
                        {g.completionPercent}%
                      </span>
                    </div>
                    <ProgressBar percent={g.completionPercent} />
                  </div>

                  <div className="flex items-center gap-3 mt-3 text-xs text-gray-500">
                    <span>Started {format(new Date(g.startDate + 'T00:00:00'), 'dd MMM yyyy')}</span>
                    {g.endDate && <span>→ {format(new Date(g.endDate + 'T00:00:00'), 'dd MMM yyyy')}</span>}
                    <span>{g.progressEntries.length} entries</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => { setProgressModal(g.id); setError('') }}
                    className="flex items-center gap-1 text-xs text-accent hover:text-orange-400 font-medium transition-colors"
                  >
                    <TrendingUp size={13} /> Log
                  </button>
                  <button onClick={() => handleToggle(g.id)} className="text-gray-500 hover:text-white transition-colors">
                    {g.active ? <PauseCircle size={14} /> : <CheckCircle2 size={14} />}
                  </button>
                  <button onClick={() => handleDelete(g.id)} className="text-gray-600 hover:text-danger transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create goal modal */}
      {showCreate && (
        <Modal title="New Goal" onClose={() => setShowCreate(false)}>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="text-xs text-gray-400 font-medium mb-1 block">Title</label>
              <input className="input" placeholder="e.g. Bowl 200 yorkers daily" value={goalForm.title}
                onChange={e => setGoalForm({ ...goalForm, title: e.target.value })} required />
            </div>
            <div>
              <label className="text-xs text-gray-400 font-medium mb-1 block">Description (optional)</label>
              <input className="input" placeholder="Any extra context..." value={goalForm.description}
                onChange={e => setGoalForm({ ...goalForm, description: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-gray-400 font-medium mb-1 block">Target Value</label>
                <input type="number" className="input" placeholder="200" min="1" value={goalForm.targetValue}
                  onChange={e => setGoalForm({ ...goalForm, targetValue: e.target.value })} required />
              </div>
              <div>
                <label className="text-xs text-gray-400 font-medium mb-1 block">Unit</label>
                <select className="input" value={goalForm.unit}
                  onChange={e => setGoalForm({ ...goalForm, unit: e.target.value })}>
                  {UNITS.map(u => <option key={u}>{u}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-gray-400 font-medium mb-1 block">Start Date</label>
                <input type="date" className="input" value={goalForm.startDate}
                  onChange={e => setGoalForm({ ...goalForm, startDate: e.target.value })} required />
              </div>
              <div>
                <label className="text-xs text-gray-400 font-medium mb-1 block">End Date (optional)</label>
                <input type="date" className="input" value={goalForm.endDate}
                  onChange={e => setGoalForm({ ...goalForm, endDate: e.target.value })} />
              </div>
            </div>
            {error && <p className="text-danger text-sm">{error}</p>}
            <div className="flex gap-3 pt-1">
              <button type="submit" className="btn-primary flex-1" disabled={submitting}>
                {submitting ? 'Creating...' : 'Create Goal 🎯'}
              </button>
              <button type="button" className="btn-ghost" onClick={() => setShowCreate(false)}>Cancel</button>
            </div>
          </form>
        </Modal>
      )}

      {/* Log progress modal */}
      {progressModal && (
        <Modal title="Log Progress" onClose={() => setProgressModal(null)}>
          <form onSubmit={handleProgress} className="space-y-4">
            <div>
              <label className="text-xs text-gray-400 font-medium mb-1 block">Value</label>
              <input type="number" className="input" placeholder="Amount completed" min="0.1" step="any"
                value={progressForm.valueLogged}
                onChange={e => setProgressForm({ ...progressForm, valueLogged: e.target.value })} required />
            </div>
            <div>
              <label className="text-xs text-gray-400 font-medium mb-1 block">Date</label>
              <input type="date" className="input" value={progressForm.date}
                onChange={e => setProgressForm({ ...progressForm, date: e.target.value })} required />
            </div>
            <div>
              <label className="text-xs text-gray-400 font-medium mb-1 block">Notes (optional)</label>
              <input className="input" placeholder="Any notes..." value={progressForm.notes}
                onChange={e => setProgressForm({ ...progressForm, notes: e.target.value })} />
            </div>
            {error && <p className="text-danger text-sm">{error}</p>}
            <div className="flex gap-3 pt-1">
              <button type="submit" className="btn-primary flex-1" disabled={submitting}>
                {submitting ? 'Saving...' : 'Log Progress'}
              </button>
              <button type="button" className="btn-ghost" onClick={() => setProgressModal(null)}>Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
