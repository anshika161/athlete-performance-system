import client from './client'

export const createAthlete = (data) => client.post('/athletes', data)
export const getAthlete    = (id)   => client.get(`/athletes/${id}`)
export const updateAthlete = (id, data) => client.put(`/athletes/${id}`, data)
export const getAllAthletes = ()    => client.get('/athletes')
