import { createContext, useContext, useState, useEffect } from 'react'

const AthleteContext = createContext(null)

export function AthleteProvider({ children }) {
  const [athlete, setAthleteState] = useState(() => {
    try {
      const stored = localStorage.getItem('athlete')
      return stored ? JSON.parse(stored) : null
    } catch {
      return null
    }
  })

  const setAthlete = (data) => {
    if (data) {
      localStorage.setItem('athlete', JSON.stringify(data))
    } else {
      localStorage.removeItem('athlete')
    }
    setAthleteState(data)
  }

  return (
    <AthleteContext.Provider value={{ athlete, setAthlete }}>
      {children}
    </AthleteContext.Provider>
  )
}

export const useAthlete = () => useContext(AthleteContext)
