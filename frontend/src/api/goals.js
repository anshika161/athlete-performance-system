import client from './client'

export const createGoal    = (athleteId, data)           => client.post(`/athletes/${athleteId}/goals`, data)
export const getGoals      = (athleteId)                 => client.get(`/athletes/${athleteId}/goals`)
export const getGoal       = (athleteId, goalId)         => client.get(`/athletes/${athleteId}/goals/${goalId}`)
export const logProgress   = (athleteId, goalId, data)   => client.post(`/athletes/${athleteId}/goals/${goalId}/progress`, data)
export const toggleGoal    = (athleteId, goalId)         => client.patch(`/athletes/${athleteId}/goals/${goalId}/toggle`)
export const deleteGoal    = (athleteId, goalId)         => client.delete(`/athletes/${athleteId}/goals/${goalId}`)
