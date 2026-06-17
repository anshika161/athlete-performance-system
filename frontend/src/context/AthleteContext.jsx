import { createContext, useContext } from 'react'
import { useAuth } from './AuthContext'

const AthleteContext = createContext(null)

export function AthleteProvider({ children }) {
  const { auth } = useAuth()

  const athlete = auth
    ? { id: auth.athleteId, name: auth.name, sport: auth.sport }
    : null

  return (
    <AthleteContext.Provider value={{ athlete }}>
      {children}
    </AthleteContext.Provider>
  )
}

export const useAthlete = () => useContext(AthleteContext)
