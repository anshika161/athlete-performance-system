import { useEffect, useState } from 'react'
import { useAthlete } from '../context/AthleteContext'
import { logMatch, getStats, deleteMatch } from '../api/matches'
import Modal from '../components/ui/Modal'
import Loader from '../components/ui/Loader'
import { Plus, Trash2, Zap, Target, TrendingDown } from 'lucide-react'
import { format } from 'date-fns'

const MATCH_TYPES = ['T20', 'ODI', 'TEST', 'PRACTICE_MATCH', 'TOURNAMENT', 'FRIENDLY']

const EMPTY_FORM = {
  matchDate: new Date().toISOString().split('T')[0],
  opponent: '', venue: '', matchType: 'T20',
  overs: '', wickets: '', runsConceded: '', economy: '', maidens: '', avgBowlingSpeed: '', dotBalls: '',
  runsScored: '', ballsFaced: '', fours: '', sixes: '',
  playerRating: '', notes: ''
}

const TYPE_COLORS = {
  T20: 'bg-orange-500/15 text-orange-400', ODI: 'bg-blue-500/15 text-blue-400',
  TEST: 'bg-purple-500/15 text-purple-400', PRACTICE_MATCH: 'bg-gray-500/15 text-gray-400',
  TOURNAMENT: 'bg-yellow-500/15 text-yellow-400', FRIENDLY: 'bg-green-500/15 text-green-400',
}

export default function Matches() {
  const { athlete } = useAthlete()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [filter, setFilter] = useState('ALL')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const n = (v) => (v === '' || v === null || v === undefined) ? null : Number(v)

  const fetchStats = () => {
    setLoading(true)
    const params = filter !== 'ALL' ? { type: filter } : {}
    getStats(athlete.id, params).then(r => setStats(r.data)).catch(setError).finally(() => setLoading(false))
  }

  useEffect(() => { fetchStats() }, [athlete.id, filter])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await logMatch(athlete.id, {
        ...form,
        overs: n(form.overs), wickets: n(form.wickets), runsConceded: n(form.runsConceded),
        economy: n(form.economy), maidens: n(form.maidens), avgBowlingSpeed: n(form.avgBowlingSpeed),
        dotBalls: n(form.dotBalls), runsScored: n(form.runsScored), ballsFaced: n(form.ballsFaced),
        fours: n(form.fours), sixes: n(form.sixes), playerRating: n(form.playerRating),
      })
      setShowModal(false); setForm(EMPTY_FORM); fetchStats()
    } catch (err) { setError(err) } finally { setSubmitting(false) }
  }

  const handleDelete = async (matchId) => {
    if (!confirm('Delete this match?')) return
    await deleteMatch(athlete.id, matchId); fetchStats()
  }

  const F = ({ label, children }) => (
    <div>
      <label className="text-xs text-gray-400 font-medium mb-1 block">{label}</label>
      {children}
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Match Performance</h1>
          <p className="text-gray-500 text-sm mt-1">Track your stats every match</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={() => setShowModal(true)}>
          <Plus size={16} /> Log Match
        </button>
      </div>

      {/* Career stats */}
      {stats && (
        <div className="grid grid-cols-4 gap-4">
          {[
            { label: 'Matches',        value: stats.totalMatches,    icon: Target },
            { label: 'Total Wickets',  value: stats.totalWickets,    icon: Zap },
            { label: 'Avg Economy',    value: stats.avgEconomy ?? '—', icon: TrendingDown },
            { label: 'Avg Rating',     value: stats.avgPlayerRating ? `${stats.avgPlayerRating}/10` : '—', icon: null },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="card text-center">
              <p className="text-3xl font-black text-white">{value}</p>
              <p className="text-xs text-gray-500 mt-1 uppercase tracking-wide font-medium">{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {['ALL', ...MATCH_TYPES].map(t => (
          <button key={t} onClick={() => setFilter(t)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              filter === t ? 'bg-accent text-white' : 'bg-surface text-gray-400 hover:text-white border border-border'
            }`}>
            {t.replace('_', ' ')}
          </button>
        ))}
      </div>

      {loading ? <Loader /> : !stats || stats.matches.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <p className="text-4xl mb-3">🏏</p>
          <p className="font-medium">No matches logged yet</p>
          <p className="text-sm mt-1">Log your first match performance</p>
        </div>
      ) : (
        <div className="space-y-3">
          {stats.matches.map(m => (
            <div key={m.id} className="card hover:border-white/10 transition-colors group">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-md ${TYPE_COLORS[m.matchType] || 'bg-gray-500/15 text-gray-400'}`}>
                      {m.matchType?.replace('_', ' ')}
                    </span>
                    {m.opponent && <span className="text-sm font-semibold text-white">vs {m.opponent}</span>}
                    {m.venue && <span className="text-xs text-gray-500">@ {m.venue}</span>}
                    <span className="text-xs text-gray-500">{format(new Date(m.matchDate + 'T00:00:00'), 'dd MMM yyyy')}</span>
                    {m.playerRating && (
                      <span className="text-xs bg-accent/15 text-accent px-2 py-0.5 rounded-md font-bold">
                        {m.playerRating}/10
                      </span>
                    )}
                  </div>
                  <div className="flex gap-6 flex-wrap text-sm">
                    {m.wickets != null && (
                      <div className="text-center">
                        <p className="text-xl font-black text-accent">{m.wickets}</p>
                        <p className="text-xs text-gray-500">Wickets</p>
                      </div>
                    )}
                    {m.overs != null && (
                      <div className="text-center">
                        <p className="text-xl font-black text-white">{m.overs}</p>
                        <p className="text-xs text-gray-500">Overs</p>
                      </div>
                    )}
                    {m.economy != null && (
                      <div className="text-center">
                        <p className="text-xl font-black text-blue-400">{m.economy}</p>
                        <p className="text-xs text-gray-500">Economy</p>
                      </div>
                    )}
                    {m.runsConceded != null && (
                      <div className="text-center">
                        <p className="text-xl font-black text-gray-300">{m.runsConceded}</p>
                        <p className="text-xs text-gray-500">Runs Given</p>
                      </div>
                    )}
                    {m.avgBowlingSpeed != null && (
                      <div className="text-center">
                        <p className="text-xl font-black text-yellow-400">{m.avgBowlingSpeed}</p>
                        <p className="text-xs text-gray-500">km/h</p>
                      </div>
                    )}
                    {m.runsScored != null && (
                      <div className="text-center">
                        <p className="text-xl font-black text-green-400">{m.runsScored}</p>
                        <p className="text-xs text-gray-500">Runs</p>
                      </div>
                    )}
                  </div>
                  {m.notes && <p className="text-xs text-gray-500 mt-2 italic">"{m.notes}"</p>}
                </div>
                <button onClick={() => handleDelete(m.id)}
                  className="text-gray-700 hover:text-danger transition-colors opacity-0 group-hover:opacity-100 shrink-0">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <Modal title="Log Match Performance" onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
            <div className="grid grid-cols-2 gap-3">
              <F label="Date"><input type="date" className="input" value={form.matchDate}
                onChange={e => setForm({ ...form, matchDate: e.target.value })} required /></F>
              <F label="Match Type"><select className="input" value={form.matchType}
                onChange={e => setForm({ ...form, matchType: e.target.value })}>
                {MATCH_TYPES.map(t => <option key={t}>{t}</option>)}
              </select></F>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <F label="Opponent"><input className="input" placeholder="e.g. Mumbai XI" value={form.opponent}
                onChange={e => setForm({ ...form, opponent: e.target.value })} /></F>
              <F label="Venue"><input className="input" placeholder="e.g. Wankhede" value={form.venue}
                onChange={e => setForm({ ...form, venue: e.target.value })} /></F>
            </div>

            <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider pt-1">Bowling Stats</p>
            <div className="grid grid-cols-3 gap-3">
              {[['overs','Overs'],['wickets','Wickets'],['runsConceded','Runs Given'],
                ['maidens','Maidens'],['dotBalls','Dot Balls'],['avgBowlingSpeed','Avg Speed (km/h)']].map(([key, lbl]) => (
                <F key={key} label={lbl}><input type="number" className="input" min="0" step="any" placeholder="—"
                  value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} /></F>
              ))}
            </div>

            <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider pt-1">Batting Stats (optional)</p>
            <div className="grid grid-cols-3 gap-3">
              {[['runsScored','Runs'],['ballsFaced','Balls'],['fours','4s'],['sixes','6s']].map(([key, lbl]) => (
                <F key={key} label={lbl}><input type="number" className="input" min="0" placeholder="—"
                  value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} /></F>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <F label="Self Rating (1–10)"><input type="number" className="input" min="1" max="10" placeholder="—"
                value={form.playerRating} onChange={e => setForm({ ...form, playerRating: e.target.value })} /></F>
            </div>
            <F label="Notes"><textarea className="input resize-none" rows={2}
              placeholder="How did the match go?" value={form.notes}
              onChange={e => setForm({ ...form, notes: e.target.value })} /></F>

            {error && <p className="text-danger text-sm">{error}</p>}
            <div className="flex gap-3 pt-1">
              <button type="submit" className="btn-primary flex-1" disabled={submitting}>
                {submitting ? 'Saving...' : 'Log Match 🏏'}
              </button>
              <button type="button" className="btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
