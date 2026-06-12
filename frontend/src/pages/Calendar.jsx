import { useEffect, useState } from 'react'
import { useAthlete } from '../context/AthleteContext'
import { getCalendar } from '../api/dashboard'
import Loader from '../components/ui/Loader'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, addMonths, subMonths, isSameMonth } from 'date-fns'

function intensity(count) {
  if (count === 0) return 'bg-surface border border-border'
  if (count === 1) return 'bg-accent/30'
  if (count === 2) return 'bg-accent/60'
  return 'bg-accent'
}

export default function Calendar() {
  const { athlete } = useAthlete()
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [heatmap, setHeatmap] = useState({})
  const [loading, setLoading] = useState(false)
  const [hoveredDate, setHoveredDate] = useState(null)

  useEffect(() => {
    const from = format(startOfMonth(currentMonth), 'yyyy-MM-dd')
    const to   = format(endOfMonth(currentMonth),   'yyyy-MM-dd')
    setLoading(true)
    getCalendar(athlete.id, from, to)
      .then((res) => setHeatmap(res.data.heatmap))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [athlete.id, currentMonth])

  // Build a 6-week grid
  const monthStart = startOfMonth(currentMonth)
  const monthEnd   = endOfMonth(currentMonth)
  const gridStart  = startOfWeek(monthStart, { weekStartsOn: 1 }) // Monday
  const gridEnd    = endOfWeek(monthEnd,     { weekStartsOn: 1 })

  const days = []
  let day = gridStart
  while (day <= gridEnd) {
    days.push(day)
    day = addDays(day, 1)
  }

  const weeks = []
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7))

  const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

  const totalSessions = Object.values(heatmap).reduce((a, b) => a + b, 0)
  const activeDays    = Object.values(heatmap).filter((c) => c > 0).length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Calendar</h1>
        <p className="text-gray-500 text-sm mt-1">Your practice heatmap</p>
      </div>

      <div className="card">
        {/* Month navigation */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors"
          >
            <ChevronLeft size={18} />
          </button>
          <h2 className="font-bold text-white text-lg">
            {format(currentMonth, 'MMMM yyyy')}
          </h2>
          <button
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        {loading ? <Loader /> : (
          <>
            {/* Day labels */}
            <div className="grid grid-cols-7 mb-2">
              {DAY_LABELS.map((d) => (
                <div key={d} className="text-center text-xs text-gray-600 font-medium">{d}</div>
              ))}
            </div>

            {/* Calendar grid */}
            <div className="space-y-1.5">
              {weeks.map((week, wi) => (
                <div key={wi} className="grid grid-cols-7 gap-1.5">
                  {week.map((d, di) => {
                    const key   = format(d, 'yyyy-MM-dd')
                    const count = heatmap[key] ?? 0
                    const inMonth = isSameMonth(d, currentMonth)
                    return (
                      <div
                        key={di}
                        onMouseEnter={() => setHoveredDate({ date: key, count })}
                        onMouseLeave={() => setHoveredDate(null)}
                        className={`relative aspect-square rounded-md flex items-center justify-center cursor-default transition-all ${
                          inMonth ? intensity(count) : 'opacity-20 bg-surface border border-border'
                        }`}
                      >
                        <span className={`text-xs font-medium ${count > 0 ? 'text-white' : 'text-gray-600'}`}>
                          {format(d, 'd')}
                        </span>
                        {/* Tooltip */}
                        {hoveredDate?.date === key && inMonth && (
                          <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-card border border-border rounded-lg px-2 py-1 text-xs whitespace-nowrap z-10 pointer-events-none shadow-xl">
                            {count === 0 ? 'No sessions' : `${count} session${count > 1 ? 's' : ''}`}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>

            {/* Legend + stats */}
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-border">
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <span>Less</span>
                {[0, 1, 2, 3].map((n) => (
                  <div key={n} className={`w-4 h-4 rounded-sm ${intensity(n)}`} />
                ))}
                <span>More</span>
              </div>
              <div className="flex gap-6 text-xs text-gray-500">
                <span><span className="text-white font-semibold">{activeDays}</span> active days</span>
                <span><span className="text-white font-semibold">{totalSessions}</span> total sessions</span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
