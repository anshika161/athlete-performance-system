import client from './client'

export const saveRecovery   = (athleteId, data)  => client.post(`/athletes/${athleteId}/recovery`, data)
export const getRecovery    = (athleteId)        => client.get(`/athletes/${athleteId}/recovery`)
export const deleteRecovery = (athleteId, logId) => client.delete(`/athletes/${athleteId}/recovery/${logId}`)
