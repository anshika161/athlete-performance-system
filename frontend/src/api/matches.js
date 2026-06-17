import client from './client'

export const logMatch    = (athleteId, data)     => client.post(`/athletes/${athleteId}/matches`, data)
export const getStats    = (athleteId, params)   => client.get(`/athletes/${athleteId}/matches`, { params })
export const deleteMatch = (athleteId, matchId)  => client.delete(`/athletes/${athleteId}/matches/${matchId}`)
