import client from './client'

export const getDashboard    = (athleteId)             => client.get(`/athletes/${athleteId}/dashboard`)
export const getCalendar     = (athleteId, from, to)   => client.get(`/athletes/${athleteId}/calendar`, { params: { from, to } })
export const getMissed       = (athleteId)             => client.get(`/athletes/${athleteId}/missed`)
