import client from './client'

export const addReflection    = (athleteId, data) => client.post(`/athletes/${athleteId}/reflections`, data)
export const getReflections   = (athleteId)       => client.get(`/athletes/${athleteId}/reflections`)
export const updateReflection = (athleteId, id, data) => client.put(`/athletes/${athleteId}/reflections/${id}`, data)
export const deleteReflection = (athleteId, id)   => client.delete(`/athletes/${athleteId}/reflections/${id}`)
