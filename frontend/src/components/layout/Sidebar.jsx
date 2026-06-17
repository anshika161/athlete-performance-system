import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Activity, BookOpen, CalendarDays,
  AlertCircle, Target, Star, MessageSquare, Heart, Trophy, Medal, LogOut
} from 'lucide-react'
import { useAthlete } from '../../context/AthleteContext'

const navItems = [
  { section: 'PHASE 1' },
  { to: '/',            label: 'Dashboard',         icon: LayoutDashboard },
  { to: '/sessions',    label: 'Sessions',           icon: Activity },
  { to: '/reflections', label: 'Reflections',        icon: BookOpen },
  { to: '/calendar',    label: 'Calendar',           icon: CalendarDays },
  { to: '/missed',      label: 'Missed Sessions',    icon: AlertCircle },
  { section: 'PHASE 2' },
  { to: '/goals',       label: 'Goals',              icon: Target },
  { to: '/ratings',     label: 'Performance Rating', icon: Star },
  { to: '/coach',       label: 'Coach Feedback',     icon: MessageSquare },
  { to: '/recovery',    label: 'Recovery',           icon: Heart },
  { section: 'PHASE 3' },
  { to: '/discipline',  label: 'Discipline Score',   icon: Medal },
  { to: '/matches',     label: 'Match Performance',  icon: Trophy },
]

export default function Sidebar() {
  const { athlete, setAthlete } = useAthlete()
  const navigate = useNavigate()

  const handleLogout = () => {
    setAthlete(null)
    navigate('/setup')
  }

  return (
    <aside className="w-60 shrink-0 h-screen sticky top-0 flex flex-col bg-surface border-r border-border">
      {/* Logo */}
      <div className="px-5 py-6 border-b border-border">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🔥</span>
          <div>
            <p className="font-bold text-white text-sm leading-tight">Athlete OS</p>
            <p className="text-gray-500 text-xs">Discipline Tracker</p>
          </div>
        </div>
      </div>

      {/* Athlete info */}
      <div className="px-5 py-4 border-b border-border">
        <p className="text-xs text-gray-500 mb-1">CURRENT ATHLETE</p>
        <p className="font-semibold text-white text-sm truncate">{athlete?.name}</p>
        <p className="text-xs text-gray-500 truncate">{athlete?.sport || 'No sport set'}</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item, i) =>
          item.section ? (
            <p key={i} className="text-xs text-gray-600 font-semibold px-3 pt-3 pb-1 tracking-widest">
              {item.section}
            </p>
          ) : (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-accent/15 text-accent'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`
              }
            >
              <item.icon size={17} />
              {item.label}
            </NavLink>
          )
        )}
      </nav>

      {/* Logout */}
      <div className="px-3 pb-5">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-500 hover:text-danger hover:bg-danger/10 transition-colors w-full"
        >
          <LogOut size={17} />
          Switch Athlete
        </button>
      </div>
    </aside>
  )
}
