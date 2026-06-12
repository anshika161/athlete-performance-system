import client from './client'

export const logSession      = (athleteId, data) => client.post(`/athletes/${athleteId}/sessions`, data)
export const getSessions     = (athleteId, params) => client.get(`/athletes/${athleteId}/sessions`, { params })
export const getSession      = (athleteId, id) => client.get(`/athletes/${athleteId}/sessions/${id}`)
export const updateSession   = (athleteId, id, data) => client.put(`/athletes/${athleteId}/sessions/${id}`, data)
export const markComplete    = (athleteId, id) => client.patch(`/athletes/${athleteId}/sessions/${id}/complete`)
export const deleteSession   = (athleteId, id) => client.delete(`/athletes/${athleteId}/sessions/${id}`)
